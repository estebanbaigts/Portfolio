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
uniform float uOutline;
uniform vec3 uInk;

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
// Bilinear filtering makes the slope of the field jump at every texel, which
// shows on the sides of the letters as fine stripes. Normals read the field
// through a cubic B-spline instead (four bilinear taps), which is smooth.
bool gSmooth = false;

float fieldCubic(vec2 uv) {
  vec2 size = vec2(textureSize(uField, 0));
  vec2 st = uv * size - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 s0 = w0 + w1, s1 = w2 + w3;
  vec2 c0 = (i - 0.5 + w1 / s0 + 0.5) / size;
  vec2 c1 = (i + 1.5 + w3 / s1 + 0.5) / size;
  return mix(
    mix(texture(uField, vec2(c1.x, c1.y)).r, texture(uField, vec2(c0.x, c1.y)).r, s0.x),
    mix(texture(uField, vec2(c1.x, c0.y)).r, texture(uField, vec2(c0.x, c0.y)).r, s0.x),
    s0.y);
}

float line(vec2 xy, float upper) {
  vec2 uv = xy / uFieldSize + 0.5;
  vec2 inside = clamp(uv, 0.0, 1.0);
  float raw = gSmooth ? fieldCubic(inside) : texture(uField, inside).r;
  float d = (raw * 2.0 - 1.0) * uRange + length((uv - inside) * uFieldSize);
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
  const vec2 k = vec2(1.0, -1.0) * 0.03;
  gSmooth = true;
  vec3 n = normalize(
    k.xyy * letters(p + k.xyy) +
    k.yyx * letters(p + k.yyx) +
    k.yxy * letters(p + k.yxy) +
    k.xxx * letters(p + k.xxx)
  );
  gSmooth = false;
  return n;
}

float softShadow(vec3 p, vec3 l) {
  float res = 1.0;
  float t = 0.06;
  for (int i = 0; i < 14; i++) {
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

  for (int i = 0; i < 200; i++) {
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
    // The bobbing wave bends the field: step shorter near the surface so rays never jump through a side.
    t += d * (d < 0.4 ? 0.55 : 0.85);
  }
  // A ray that runs out of steps while still inside the box is creeping
  // along a side of a letter: it touches it, it does not miss it.
  if (!found && t <= tEnd && closest < 0.05) {
    found = true;
    t = closestT;
  }

  // Antialiased silhouette: rays that only graze the letters keep a
  // partial coverage over roughly one pixel.
  float footprint = 0.0016 * closestT;
  // Ink outline: rays that pass just outside a letter draw a black line
  // around it, a few pixels wide whatever the distance.
  float outlineWidth = uOutline * 0.0045 * closestT;
  float coverage = found ? 1.0 : 1.0 - smoothstep(outlineWidth, outlineWidth + footprint, closest);
  if (coverage <= 0.0) discard;
  if (!found) t = closestT;
  else {
    // A few exact steps onto the surface, so the edges do not show the march as stripes.
    for (int k = 0; k < 4; k++) t += letters(ro + rd * t);
  }

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 v = -rd;
  // A studio light of its own: the name stays the same white whatever the
  // sky does around it (night at the opening, blue by day).
  vec3 l = normalize(vec3(-0.45, 0.8, 0.6));

  float wrap = 0.6;
  float diffuse = clamp((dot(n, l) + wrap) / (1.0 + wrap), 0.0, 1.0);
  float shadow = softShadow(p + n * 0.02, l);
  float ao = occlusion(p, n);

  // Soft cool fill from below, white from above: shading, never grey patches.
  vec3 fill = mix(vec3(0.78, 0.83, 0.96), vec3(1.0), n.y * 0.5 + 0.5);
  float light = 0.5 + 0.5 * diffuse * mix(0.7, 1.0, shadow);
  vec3 color = uColor * fill * light * mix(0.6, 1.0, ao * ao);

  // Satin sheen on the curves.
  vec3 h = normalize(l + v);
  float spec = pow(clamp(dot(n, h), 0.0, 1.0), 40.0) * mix(0.6, 1.0, shadow);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  color += vec3(1.0) * spec * 0.1;
  color = mix(color, vec3(1.0), fresnel * 0.12);
  // Filmic tone mapping turns 1.0 into a light grey: lift it so white stays white.
  color *= 1.5;

  float fogAmount = 1.0 - exp(-pow(uFogDensity * t, 2.0));
  color = mix(color, uFogColor, fogAmount);

  // The same ink where the surface turns away: each letter gets its contour,
  // even where it passes in front of another.
  float rimInk = smoothstep(0.2, 0.08, dot(n, v));
  float ink = found ? rimInk : 1.0;
  color = mix(color, uInk, ink * uOutline);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor *= coverage * uOpacity;
}
`;
