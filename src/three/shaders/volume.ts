/**
 * Raymarched cloud volumes.
 *
 * Every cloud (the puffs, the sea of clouds) is a box mesh rendered from
 * its back faces, so it also draws when the camera is inside it. The fragment
 * shader marches the view ray through the box and integrates light with:
 *  - Beer–Lambert extinction toward the sun (a few shadow samples),
 *  - a dual-lobe Henyey–Greenstein phase (silver lining against the sun),
 *  - a cheap multiple-scattering approximation (Wrenninge octaves),
 *  - energy-conserving step integration (Hillaire 2015),
 *  - ambient light from the sky, darker on the belly and deep inside.
 *
 * Each volume type plugs in its own density functions:
 *   float sceneDistance(vec3 p)    lower bound to the cloud, > 0 skips empty space
 *   float density(vec3 p, float distance)
 *   float lightDensity(vec3 p)     cheaper density for the shadow rays
 *   vec3  ambient(vec3 p, float distance)
 *   float surfaceShade(vec3 p)     extra shaping of the sunlight (1.0 for none)
 */

export const volumeVertex = /* glsl */ `
varying vec3 vWorld;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const header = /* glsl */ `
#define PI 3.14159265

uniform sampler3D uNoise;
uniform float uTime;
uniform vec3 uWind;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbTop;
uniform vec3 uAmbBottom;
uniform vec3 uFogColor;
uniform float uFogDensity;

uniform vec3 uBoxMin;
uniform vec3 uBoxMax;
uniform float uStep;
uniform float uEmptyStep;
uniform int uMaxSteps;
uniform int uLightSteps;
uniform float uLightStep;
uniform float uExtinction;
uniform float uOpacity;

varying vec3 vWorld;

vec2 boxHit(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 inv = 1.0 / rd;
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  return vec2(max(max(tmin.x, tmin.y), tmin.z), min(min(tmax.x, tmax.y), tmax.z));
}

float remap(float v, float a, float b, float c, float d) {
  return c + (v - a) * (d - c) / (b - a);
}

// Interleaved gradient noise: per-pixel jitter that hides step banding.
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float henyeyGreenstein(float c, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * PI * pow(1.0 + g2 - 2.0 * g * c, 1.5));
}

// Light reaching a sample after crossing 'od' of optical depth, with
// attenuated octaves standing in for multiple scattering.
float sunTransmittance(float od, float c) {
  float sum = 0.0;
  float a = 1.0;
  float b = 1.0;
  float g = 1.0;
  for (int k = 0; k < 3; k++) {
    float ph = mix(henyeyGreenstein(c, -0.2 * g), henyeyGreenstein(c, 0.75 * g), 0.55);
    sum += a * exp(-od * uExtinction * b) * ph * 4.0 * PI;
    a *= 0.5;
    b *= 0.35;
    g *= 0.5;
  }
  return sum;
}
`;

const march = /* glsl */ `
float lightDepth(vec3 p) {
  float od = 0.0;
  float s = uLightStep;
  vec3 q = p;
  for (int j = 0; j < 8; j++) {
    if (j >= uLightSteps) break;
    q += uSunDir * s;
    od += lightDensity(q) * s;
    s *= 1.7;
  }
  return od;
}

void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - cameraPosition);
  vec2 hit = boxHit(ro, rd, uBoxMin, uBoxMax);
  float tStart = max(hit.x, 0.0);
  float tEnd = hit.y;
  if (tEnd <= tStart || uOpacity <= 0.001) discard;

  float baseStep = max(uStep, (tEnd - tStart) / float(uMaxSteps));
  float t = tStart + baseStep * ign(gl_FragCoord.xy);
  float cosTheta = dot(rd, uSunDir);

  vec3 color = vec3(0.0);
  float transmittance = 1.0;
  float firstHit = -1.0;

  for (int i = 0; i < 256; i++) {
    if (i >= uMaxSteps || t > tEnd || transmittance < 0.01) break;
    vec3 p = ro + rd * t;

    float dist = sceneDistance(p);
    if (dist > 0.0) {
      t += max(dist, baseStep);
      continue;
    }

    float d = density(p, dist);
    if (d > 0.002) {
      if (firstHit < 0.0) firstHit = t;
      vec3 sun = uSunColor * sunTransmittance(lightDepth(p), cosTheta) * surfaceShade(p);
      vec3 light = sun + ambient(p, dist);
      float sigma = d * uExtinction;
      float stepT = exp(-sigma * baseStep);
      color += transmittance * light * (1.0 - stepT);
      transmittance *= stepT;
      t += baseStep;
    } else {
      t += baseStep * uEmptyStep;
    }
  }

  if (firstHit < 0.0) discard;

  float alpha = (1.0 - transmittance) * uOpacity;
  vec3 straight = color / max(1.0 - transmittance, 1e-4);

  // Aerial perspective, matching THREE.FogExp2 on the solid objects.
  float fogAmount = 1.0 - exp(-pow(uFogDensity * firstHit, 2.0));
  straight = mix(straight, uFogColor, fogAmount);

  gl_FragColor = vec4(straight, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb *= gl_FragColor.a;
}
`;

/** Glues the shared header, a volume's density functions and the marcher. */
export const volumeFragment = (densityFunctions: string) => header + densityFunctions + march;

/* ------------------------------------------------------------------------ */
/* Cumulus puffs: three blended ellipsoids with a flat base, then noise.    */
/* ------------------------------------------------------------------------ */

export const puffDensity = /* glsl */ `
uniform vec3 uCenter;
uniform vec3 uRadius;
uniform float uSeed;
uniform float uPuff;
uniform float uSoft;
uniform float uErode;
uniform float uDensity;
uniform float uNoiseScale;

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float body(vec3 p) {
  vec3 q = p - uCenter;
  vec3 r = uRadius;
  float flip = sign(sin(uSeed * 12.9898) + 0.001);
  q.x *= flip;
  float d = sdEllipsoid(q - vec3(-0.42, -0.12, 0.05) * r, r * vec3(0.55, 0.55, 0.7));
  d = smin(d, sdEllipsoid(q - vec3(0.4, -0.08, -0.1) * r, r * vec3(0.58, 0.6, 0.72)), 0.35 * r.y);
  d = smin(d, sdEllipsoid(q - vec3(0.02, 0.2, 0.0) * r, r * vec3(0.55, 0.72, 0.7)), 0.35 * r.y);
  return max(d, -(q.y + 0.42 * r.y));
}

float margin() {
  return uPuff * 0.55 + uSoft;
}

float sceneDistance(vec3 p) {
  return body(p) - margin();
}

float shapeNoise(vec3 p) {
  return texture(uNoise, p * uNoiseScale + uWind * uTime + uSeed).r;
}

float density(vec3 p, float dist) {
  float sd = dist + margin();
  float s = sd - (shapeNoise(p) - 0.62) * uPuff;
  float d = smoothstep(uSoft, -uSoft * 1.6, s);
  if (d <= 0.0) return 0.0;
  float detail = texture(uNoise, p * uNoiseScale * 2.6 + uWind * uTime * 1.5 + uSeed * 0.37).g;
  float erosion = uErode * (1.0 - d);
  d = clamp((d - detail * erosion) / max(1.0 - detail * erosion, 0.05), 0.0, 1.0);
  return d * uDensity;
}

float lightDensity(vec3 p) {
  float s = body(p) - (shapeNoise(p) - 0.62) * uPuff;
  return smoothstep(uSoft, -uSoft * 1.6, s) * uDensity;
}

float surfaceShade(vec3 p) {
  return 1.0;
}

vec3 ambient(vec3 p, float dist) {
  float h = clamp((p.y - uCenter.y) / (uRadius.y * 1.4) + 0.5, 0.0, 1.0);
  float occlusion = 0.45 + 0.55 * exp(min(dist + margin(), 0.0) / uRadius.y * 2.5);
  return mix(uAmbBottom, uAmbTop, h) * occlusion;
}
`;

/* ------------------------------------------------------------------------ */
/* Layers: a cloud bank or a sea of clouds, shaped along one axis.           */
/* ------------------------------------------------------------------------ */

export const layerDensity = /* glsl */ `
uniform vec3 uAxis;
uniform float uCoverage;
uniform float uDensity;
uniform float uShapeScale;
uniform float uDetailScale;
uniform float uErode;
uniform float uEdgeFade;

float profileHeight(vec3 p) {
  vec3 size = uBoxMax - uBoxMin;
  return dot(p - uBoxMin, uAxis) / dot(size, abs(uAxis));
}

float sceneDistance(vec3 p) {
  return -1.0;
}

float coverage(vec3 p) {
  float h = clamp(profileHeight(p), 0.0, 1.0);
  float profile = smoothstep(0.0, 0.28, h) * smoothstep(1.0, 0.5, h);
  // Fade at the sides only: along its axis the layer is shaped by the profile.
  vec3 edge = min(p - uBoxMin, uBoxMax - p) + abs(uAxis) * 1e4;
  float fade = smoothstep(0.0, uEdgeFade, min(edge.x, min(edge.y, edge.z)));
  float shape = texture(uNoise, p * uShapeScale + uWind * uTime * 0.6).r;
  return clamp(remap(shape * profile * fade, 1.0 - uCoverage, 1.0, 0.0, 1.0), 0.0, 1.0);
}

float density(vec3 p, float dist) {
  float d = coverage(p);
  if (d <= 0.0) return 0.0;
  float detail = texture(uNoise, p * uDetailScale + uWind * uTime * 1.5).g;
  float erosion = uErode * (1.0 - d);
  d = clamp((d - detail * erosion) / max(1.0 - detail * erosion, 0.05), 0.0, 1.0);
  return d * uDensity;
}

float lightDensity(vec3 p) {
  return coverage(p) * uDensity;
}

float surfaceShade(vec3 p) {
  return 1.0;
}

vec3 ambient(vec3 p, float dist) {
  float h = clamp((p.y - uBoxMin.y) / (uBoxMax.y - uBoxMin.y), 0.0, 1.0);
  return mix(uAmbBottom, uAmbTop, h);
}
`;
