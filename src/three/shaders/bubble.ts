/**
 * The name as solid 3D bubble letters.
 *
 * The 2D signed distance field of the typeface is inflated into a pillow
 * (thicker toward the core of each stroke) and sphere-traced inside a box.
 * Shading is soft and satin, like a balloon in daylight: wrapped diffuse,
 * soft shadows the letters cast on each other, ambient occlusion from the
 * field, sky reflections on the rim and a faint light passing through.
 */

export const bubbleVertex = /* glsl */ `
varying vec3 vWorld;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const bubbleFragment = /* glsl */ `
uniform sampler2D uField;
uniform vec3 uCenter;
uniform vec2 uFieldSize;
uniform float uRange;
uniform float uThickness;
uniform float uInflate;
uniform float uBold;
uniform float uRim;
uniform float uTime;
uniform mat3 uRotation;
uniform vec2 uSplit;
uniform float uWobble;
uniform float uOpacity;

uniform vec3 uBoxMin;
uniform vec3 uBoxMax;
uniform int uMaxSteps;

uniform vec3 uColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbTop;
uniform vec3 uAmbBottom;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vWorld;

vec2 boxHit(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 inv = 1.0 / rd;
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  return vec2(max(max(tmin.x, tmin.y), tmin.z), min(min(tmax.x, tmax.y), tmax.z));
}

// Distance to one line of the name. The field holds both lines, the first
// in its upper half; each line is read only from its own half so the two can
// be pulled apart.
float line(vec2 xy, float upper) {
  vec2 uv = xy / uFieldSize + 0.5;
  vec2 inside = clamp(uv, 0.0, 1.0);
  float d = (texture(uField, inside).r * 2.0 - 1.0) * uRange + length((uv - inside) * uFieldSize);
  float wrongHalf = upper > 0.5 ? step(uv.y, 0.5) : step(0.5, uv.y);
  return d + wrongHalf * uRange * 2.0;
}

float letters(vec3 p) {
  vec3 q = uRotation * (p - uCenter);
  // Each letter bobs on a slow travelling wave.
  float wave = sin(q.x * 0.38 + uTime * 0.55) * 0.14 + sin(q.x * 0.87 - uTime * 0.31) * 0.06;
  q.y -= wave * uWobble;
  q.z -= wave * 0.6 * uWobble;

  float top = line(q.xy - vec2(-uSplit.x, uSplit.y), 1.0);
  float bottom = line(q.xy - vec2(uSplit.x, -uSplit.y), 0.0);
  float d2 = min(top, bottom) - uBold;

  // Rounded extrusion: the outline is shrunk by the rim radius, extruded,
  // then grown back, so every edge is a soft tube like a balloon seam.
  // The faces bulge a little toward the core of each stroke.
  float rim = min(uRim, uThickness);
  float shrunk = d2 + rim;
  float bulge = 0.55 + 0.45 * sqrt(clamp(-shrunk / uInflate, 0.0, 1.0));
  float halfDepth = max(uThickness - rim, 0.0) * bulge;
  vec2 w = vec2(shrunk, abs(q.z) - halfDepth);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - rim;
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0) * 0.035;
  return normalize(
    k.xyy * letters(p + k.xyy) +
    k.yyx * letters(p + k.yyx) +
    k.yxy * letters(p + k.yxy) +
    k.xxx * letters(p + k.xxx)
  );
}

float softShadow(vec3 p, vec3 l) {
  float res = 1.0;
  float t = 0.06;
  for (int i = 0; i < 24; i++) {
    float h = letters(p + l * t);
    res = min(res, 9.0 * h / t);
    t += clamp(h, 0.05, 0.6);
    if (res < 0.01 || t > 9.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

float occlusion(vec3 p, vec3 n) {
  float occ = 0.0;
  float scale = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 0.08 * float(i);
    occ += (h - letters(p + n * h)) * scale;
    scale *= 0.7;
  }
  return clamp(1.0 - 1.8 * occ, 0.0, 1.0);
}

void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - cameraPosition);
  vec2 hit = boxHit(ro, rd, uBoxMin, uBoxMax);
  float t = max(hit.x, 0.0);
  float tEnd = hit.y;
  if (tEnd <= t || uOpacity <= 0.001) discard;

  float closest = 1e9;
  float closestT = t;
  bool found = false;

  for (int i = 0; i < 160; i++) {
    if (i >= uMaxSteps || t > tEnd) break;
    float d = letters(ro + rd * t);
    if (d < closest) {
      closest = d;
      closestT = t;
    }
    if (d < 0.002 * t) {
      found = true;
      break;
    }
    t += d * 0.85;
  }

  // Antialiased silhouette: rays that only graze the letters keep a
  // partial coverage over roughly one pixel.
  float footprint = 0.0016 * closestT;
  float coverage = found ? 1.0 : 1.0 - smoothstep(0.0, footprint, closest);
  if (coverage <= 0.0) discard;
  if (!found) t = closestT;

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 v = -rd;
  vec3 l = normalize(uSunDir);

  float wrap = 0.45;
  float diffuse = clamp((dot(n, l) + wrap) / (1.0 + wrap), 0.0, 1.0);
  float shadow = softShadow(p + n * 0.02, l);
  float ao = occlusion(p, n);

  vec3 sky = mix(uAmbBottom, uAmbTop, n.y * 0.5 + 0.5);
  vec3 color = uColor * (uSunColor * diffuse * mix(0.35, 1.0, shadow) * 0.42 + sky * ao * 0.95);

  // Light glowing through the thin edges, as in a balloon against the sun.
  float through = pow(clamp(dot(v, -l) * 0.5 + 0.5, 0.0, 1.0), 3.0) * (1.0 - ao * 0.5);
  color += uSunColor * through * 0.08;

  // Satin sheen and sky reflected on grazing faces.
  vec3 h = normalize(l + v);
  float spec = pow(clamp(dot(n, h), 0.0, 1.0), 48.0) * shadow;
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  color += uSunColor * spec * 0.12;
  color = mix(color, uAmbTop * 1.15, fresnel * 0.35);

  float fogAmount = 1.0 - exp(-pow(uFogDensity * t, 2.0));
  color = mix(color, uFogColor, fogAmount);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor *= coverage * uOpacity;
}
`;
