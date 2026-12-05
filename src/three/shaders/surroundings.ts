/**
 * The world around each project. Every surrounding paints a tall open
 * cylinder centred on its project, seen from inside: `paint(a, y)` gets the
 * angle around the project (0 straight behind it, seen from the camera) and
 * the height, and returns a colour with its coverage. The same painter is
 * reused by the floors that reflect it.
 */

export const BACKDROP_RADIUS = 90;
export const BACKDROP_HEIGHT = 120;

const common = /* glsl */ `
uniform float uTime;
uniform float uPresence;
uniform vec3 uFogColor;
uniform vec3 uSunColor;
#define PI 3.14159265
#define R ${BACKDROP_RADIUS.toFixed(1)}
float hash1(float n) { return fract(sin(n) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise1(float x) {
  float i = floor(x), f = fract(x);
  return mix(hash1(i), hash1(i + 1.0), f * f * (3.0 - 2.0 * f));
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
float fbm1(float x) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) { v += a * noise1(x); x *= 2.07; a *= 0.5; }
  return v;
}
/** Ridge noise: sharp crests, as eroded mountains have. */
float ridge1(float x) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) { v += a * (1.0 - abs(noise1(x) * 2.0 - 1.0)); x *= 2.11; a *= 0.48; }
  return v;
}
`;

/** Each painter: vec4 paint(float a, float y) → rgb, coverage. `s` is the arc length a * R. */
const painters = {
  /** Range after range of peaks fading into the haze, snow on the crests. */
  summit: /* glsl */ `
vec4 paint(float a, float y) {
  float s = a * R;
  vec4 col = vec4(0.0);
  for (int i = 2; i >= 0; i--) {
    float fi = float(i);
    float far = fi / 2.0;
    float crest = mix(4.0, 13.0, 1.0 - far * 0.5) * ridge1(s * (0.022 + fi * 0.004) + fi * 17.0) - 4.0 + fi * 3.5;
    // The front range dips where the project sits, so it is never hidden.
    crest -= (1.0 - far) * 6.0 * exp(-a * a * 10.0);
    if (y < crest) {
      float below = crest - y;
      float snow = smoothstep(2.2, 0.4, below + (noise1(s * 0.4 + fi * 9.0) - 0.5) * 2.4);
      float face = noise1(s * 0.15 + y * 0.3 + fi * 5.0);
      vec3 rock = mix(vec3(0.26, 0.29, 0.36), vec3(0.42, 0.44, 0.5), face);
      vec3 c = mix(rock, vec3(0.92, 0.94, 0.98), snow * 0.9);
      c *= 0.75 + 0.35 * uSunColor / max(max(uSunColor.r, uSunColor.g), 0.001);
      c = mix(c, uFogColor, 0.25 + far * 0.55 + smoothstep(0.0, 18.0, below) * 0.3);
      col = vec4(c, 1.0);
    }
  }
  // A sea of clouds flows slowly at the foot of the ranges.
  float flow = noise2(vec2(s * 0.045 + uTime * 0.12, 3.0)) * 0.6 + noise2(vec2(s * 0.13 - uTime * 0.2, 9.0)) * 0.4;
  float sea = smoothstep(-1.5, -4.5, y + (flow - 0.5) * 4.0);
  float puff = noise2(vec2(s * 0.09 + uTime * 0.15, y * 0.25));
  vec3 cloud = mix(uFogColor * 0.9, vec3(1.0, 0.97, 0.95), 0.45 + 0.55 * puff);
  col = mix(col, vec4(cloud, 1.0), sea);
  return col;
}`,

  /** A workshop wall where huge gears turn slowly in the warm dark. */
  automata: /* glsl */ `
float gear(vec2 p, float r, float teeth, float turn) {
  float d = length(p);
  float th = atan(p.y, p.x) + turn;
  float tooth = smoothstep(0.35, 0.5, abs(fract(th * teeth / (2.0 * PI)) - 0.5) * 2.0);
  float outer = r + tooth * r * 0.09;
  float body = smoothstep(outer + 0.15, outer - 0.15, d);
  float hub = smoothstep(r * 0.22, r * 0.2, d);
  float spokes = smoothstep(0.62, 0.6, d / r) * (1.0 - smoothstep(0.05, 0.08, abs(sin(th * 3.0)) * d / r));
  float rim = smoothstep(0.66, 0.68, d / r);
  return body * max(max(rim, spokes), hub);
}
vec4 paint(float a, float y) {
  vec2 p = vec2(a * R, y);
  float t = uTime * 0.12;
  float g = 0.0;
  g = max(g, gear(p - vec2(-34.0, 6.0), 18.0, 24.0, t));
  g = max(g, gear(p - vec2(-6.0, 22.0), 13.0, 18.0, -t * 24.0 / 18.0 + 0.1));
  g = max(g, gear(p - vec2(34.0, 2.0), 22.0, 30.0, -t * 0.8));
  g = max(g, gear(p - vec2(70.0, 20.0), 12.0, 16.0, t * 1.5));
  g = max(g, gear(p - vec2(-72.0, 18.0), 15.0, 20.0, -t));
  vec3 wall = mix(vec3(0.03, 0.018, 0.012), uFogColor * 0.55, smoothstep(-20.0, 10.0, y) * 0.5);
  vec3 metal = vec3(0.13, 0.08, 0.045) * (0.5 + 0.5 * smoothstep(-10.0, 30.0, y));
  float breath = 0.7 + 0.3 * sin(uTime * 1.3) * sin(uTime * 0.7 + 1.0);
  wall += vec3(1.0, 0.42, 0.12) * exp(-abs(y + 12.0) * 0.07) * exp(-abs(p.x) * 0.012) * 0.45 * breath;
  vec3 c = mix(wall, metal * (1.0 + breath * 0.25), g);
  // Rim of firelight on the gear teeth.
  c += vec3(1.0, 0.5, 0.2) * g * smoothstep(5.0, -20.0, y) * 0.12 * breath;
  return vec4(c, 1.0);
}`,

  /** A black studio: long softboxes hang in the dark. */
  void: /* glsl */ `
vec4 paint(float a, float y) {
  float s = a * R;
  vec3 c = vec3(0.012, 0.012, 0.016);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cx = (fi - 1.0) * 55.0;
    float box = smoothstep(9.0, 7.5, abs(s - cx)) * smoothstep(1.6, 1.0, abs(y - 26.0 - fi * 3.0));
    c += vec3(0.85, 0.86, 0.95) * box * (0.7 + 0.3 * fi);
  }
  c += vec3(0.04, 0.04, 0.06) * exp(-abs(y) * 0.08);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float cx = sin(uTime * 0.22 + fi * 2.6) * 70.0;
    float width = 4.0 + (30.0 - y) * 0.18;
    float beam = exp(-pow((s - cx) / width, 2.0)) * smoothstep(34.0, 20.0, y) * smoothstep(-25.0, 0.0, y);
    c += vec3(0.55, 0.58, 0.75) * beam * 0.22;
  }
  return vec4(c, 1.0);
}`,

  /** Under the swell: light shafts from above, the dark below. */
  ocean: /* glsl */ `
vec4 paint(float a, float y) {
  float s = a * R;
  float up = smoothstep(-40.0, 45.0, y);
  vec3 c = mix(vec3(0.0, 0.015, 0.04), vec3(0.06, 0.35, 0.5), up * up);
  float shafts = pow(noise1(s * 0.12 + y * 0.025 + uTime * 0.04), 3.0) * 1.6;
  shafts += pow(noise1(s * 0.31 - uTime * 0.07 + 7.0), 6.0);
  c += vec3(0.25, 0.6, 0.75) * shafts * smoothstep(-25.0, 40.0, y) * 0.35;
  // Whales gliding past, far off in the blue.
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float span = 2.0 * PI * R;
    float wx = mod(uTime * (2.4 + fi) + fi * 180.0, span) - span * 0.5;
    vec2 q = vec2(s - wx, y - 6.0 - fi * 12.0 + sin(uTime * 0.3 + fi) * 1.5) / (1.0 - fi * 0.35);
    float body = length(q / vec2(16.0, 3.4)) - 1.0;
    float tail = length((q + vec2(17.5, -sin(uTime * 0.9 + fi) * 1.2)) / vec2(2.2, 4.2)) - 1.0;
    float fin = length((q - vec2(2.0, -3.2)) / vec2(4.0, 1.0)) - 1.0;
    float shape = smoothstep(0.15, -0.15, min(min(body, tail), fin));
    c = mix(c, c * 0.25 + vec3(0.0, 0.02, 0.04), shape * (0.75 - fi * 0.25));
  }
  return vec4(c, 1.0);
}`,

  /** A laptop screen as wide as the sky, with its notch, where Yumi lives. */
  yumi: /* glsl */ `
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 paint(float a, float y) {
  vec2 p = vec2(a * R, y - 8.0);
  vec2 half_ = vec2(95.0, 52.0);
  float frame = roundRect(p, half_ + 4.0, 7.0);
  float screen = roundRect(p, half_, 3.0);
  float notch = roundRect(p - vec2(0.0, half_.y), vec2(14.0, 4.5), 2.5);
  vec3 c = vec3(0.0);
  float cover = smoothstep(0.6, 0.0, frame);
  // Wallpaper: slow violet blooms.
  vec2 w = p * 0.02;
  float bloom = noise2(w + vec2(uTime * 0.02, 0.0)) * 0.6 + noise2(w * 2.3 - uTime * 0.015) * 0.4;
  vec3 paper = mix(vec3(0.05, 0.03, 0.14), vec3(0.36, 0.24, 0.78), smoothstep(0.35, 0.85, bloom));
  paper = mix(paper, vec3(0.85, 0.55, 0.9), smoothstep(0.75, 0.95, bloom) * 0.35);
  paper *= 0.75;
  // Menu bar along the top of the screen.
  float bar = smoothstep(half_.y - 3.6, half_.y - 3.4, p.y);
  paper = mix(paper, vec3(0.12, 0.09, 0.22), bar);
  // Little request cards float up the screen, as the notch asks before acting.
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 cc = vec2((fract(sin(fi * 12.9) * 43758.5) - 0.5) * 150.0, mod(uTime * 2.6 + fi * 19.0, 104.0) - 52.0);
    float card = roundRect(p - cc, vec2(15.0, 5.0), 2.5);
    float fade = smoothstep(52.0, 38.0, abs(cc.y));
    paper = mix(paper, vec3(0.75, 0.68, 1.0), smoothstep(0.3, -0.3, card) * 0.22 * fade);
    paper += vec3(0.6, 0.5, 1.0) * smoothstep(0.6, 0.0, abs(card)) * 0.25 * fade;
  }
  c = mix(vec3(0.015, 0.012, 0.02), paper, smoothstep(0.4, -0.4, screen));
  c = mix(c, vec3(0.0), smoothstep(0.4, -0.4, notch));
  // Rim light on the aluminium.
  c += vec3(0.35, 0.3, 0.55) * smoothstep(1.2, 0.0, abs(frame)) * 0.5;
  return vec4(c, cover);
}`,

  /** Through a camera's viewfinder: corner marks, a face box, a live histogram. */
  luxmeter: /* glsl */ `
vec4 paint(float a, float y) {
  vec2 p = vec2(a * R, y - 6.0);
  float line = 0.0;
  // Corner brackets of the frame.
  vec2 q = abs(p) - vec2(78.0, 40.0);
  float corner = step(abs(q.x), 0.35) * step(-12.0, q.y) * step(q.y, 0.35) + step(abs(q.y), 0.35) * step(-12.0, q.x) * step(q.x, 0.35);
  line = max(line, corner * step(max(q.x, q.y), 0.35));
  // Face detection box, breathing slightly.
  vec2 f = p - vec2(-40.0, 10.0);
  vec2 fb = vec2(13.0, 16.0) * (1.0 + 0.015 * sin(uTime * 2.0));
  float box = step(abs(max(abs(f.x) - fb.x, abs(f.y) - fb.y)), 0.25);
  line = max(line, box);
  // Histogram along the bottom.
  float hx = (p.x + 60.0) / 120.0;
  if (hx > 0.0 && hx < 1.0 && p.y < -26.0 && p.y > -40.0) {
    float bin = floor(hx * 64.0);
    float hgt = exp(-pow((bin - 36.0) / 14.0, 2.0)) * 0.8 + noise1(bin * 0.7 + uTime * 2.0) * 0.25;
    line = max(line, step(p.y + 40.0, hgt * 14.0) * step(0.15, fract(hx * 64.0)) * 0.55);
  }
  // A scan line sweeps the frame, as the script reads each image.
  float scanY = mod(uTime * 14.0, 80.0) - 40.0;
  line = max(line, exp(-abs(p.y - scanY) * 1.5) * step(abs(p.x), 78.0) * 0.8);
  line = max(line, smoothstep(12.0, 0.0, scanY - p.y) * step(p.y, scanY) * step(abs(p.x), 78.0) * 0.08);
  // Centre cross.
  line = max(line, step(abs(p.x), 0.25) * step(abs(p.y), 3.0) + step(abs(p.y), 0.25) * step(abs(p.x), 3.0));
  return vec4(vec3(1.0, 0.98, 0.92), clamp(line, 0.0, 1.0) * 0.55);
}`,

  /** A crenellated city wall under the stars, lit from inside. */
  poterne: /* glsl */ `
vec4 paint(float a, float y) {
  float s = a * R;
  // Stars above everything.
  vec2 g = vec2(s, y) * 0.6;
  float star = step(0.995, hash2(floor(g))) * smoothstep(0.35, 0.0, length(fract(g) - 0.5)) * smoothstep(0.0, 20.0, y);
  vec3 c = vec3(0.9, 0.92, 1.0) * star * (0.6 + 0.4 * sin(uTime * 1.5 + hash2(floor(g)) * 40.0));
  float cover = star;
  // The wall: rises toward towers, merlons along the top.
  float tower = smoothstep(0.85, 1.0, noise1(s * 0.03 + 2.0));
  float top = 7.0 + tower * 7.0 + (noise1(s * 0.05) - 0.5) * 2.0;
  float merlon = step(0.5, fract(s / (tower > 0.5 ? 2.4 : 3.2)));
  top += merlon * 1.6;
  if (y < top) {
    vec2 b = vec2(s / 1.3 + step(1.0, mod(floor(y / 0.55), 2.0)) * 0.5, y / 0.55);
    float joint = smoothstep(0.04, 0.0, min(fract(b.x), fract(b.y)));
    vec3 stone = vec3(0.045, 0.055, 0.09) * (0.8 + 0.4 * hash2(floor(b)));
    stone *= 1.0 - joint * 0.35;
    // A few lit windows and the glow of the town behind the wall.
    vec2 wcell = floor(vec2(s / 6.0, y / 5.0));
    float lit = step(0.93, hash2(wcell + 3.0)) * step(0.0, y) * step(y, top - 3.0);
    vec2 wf = fract(vec2(s / 6.0, y / 5.0)) - 0.5;
    stone += vec3(1.0, 0.62, 0.3) * lit * step(abs(wf.x), 0.12) * step(abs(wf.y), 0.2) * 1.6;
    stone = mix(stone, uFogColor * 0.6, 0.35);
    c = stone;
    cover = 1.0;
  } else {
    c += vec3(1.0, 0.55, 0.25) * exp(-(y - top) * 0.35) * 0.18;
    cover = max(cover, exp(-(y - top) * 0.35) * 0.4);
    // Watchmen's searchlights sweep the night.
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float base = (fi - 0.5) * 90.0;
      float lean = sin(uTime * 0.35 + fi * 2.0) * 1.1;
      float h = y - top;
      float beam = exp(-pow((s - base - h * lean) / (1.0 + h * 0.12), 2.0)) * exp(-h * 0.02);
      c += vec3(1.0, 0.85, 0.6) * beam * 0.35;
      cover = max(cover, beam * 0.5);
    }
  }
  return vec4(c, cover);
}`,

  /** A dark gallery: wall washers draw soft cones of light on the walls. */
  gallery: /* glsl */ `
vec4 paint(float a, float y) {
  float s = a * R;
  vec3 c = vec3(0.035, 0.035, 0.04);
  float cell = floor(s / 26.0 + 0.5);
  float x = s - cell * 26.0;
  float cone = exp(-x * x / (40.0 + (22.0 - y) * 5.0)) * smoothstep(24.0, 18.0, y) * smoothstep(-12.0, 6.0, y);
  c += vec3(0.95, 0.9, 0.8) * cone * 0.22;
  // A frame where each cone lands.
  float frame = step(abs(x), 5.0) * step(abs(y - 6.0), 3.5);
  float inner = step(abs(x), 4.4) * step(abs(y - 6.0), 2.9);
  c = mix(c, vec3(0.12, 0.11, 0.1), frame - inner);
  c = mix(c, vec3(0.06, 0.06, 0.065) + 0.05 * hash1(cell), inner);
  return vec4(c, 1.0);
}`,
} as const;

export type Surrounding = keyof typeof painters;

export const backdropVertex = /* glsl */ `
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export function backdropFragment(kind: Surrounding) {
  return /* glsl */ `
${common}
${painters[kind]}
varying vec3 vLocal;
void main() {
  float a = atan(vLocal.x, -vLocal.z);
  vec4 c = paint(a, vLocal.y);
  gl_FragColor = vec4(c.rgb, c.a * uPresence);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
}

/**
 * A floor that reflects the backdrop: the reflected ray is traced to the
 * cylinder and painted there, faded by a fresnel term and blurred by distance.
 */
export const floorVertex = /* glsl */ `
varying vec3 vLocal;
varying vec3 vCamLocal;
uniform vec3 uCamLocal;
void main() {
  vLocal = position;
  vCamLocal = uCamLocal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export function floorFragment(kind: Surrounding, o: { base: string; pool: string; reflect: number }) {
  return /* glsl */ `
${common}
${painters[kind]}
varying vec3 vLocal;
varying vec3 vCamLocal;
void main() {
  vec3 rd = normalize(vLocal - vCamLocal);
  rd.y = -rd.y;
  // Where the reflected ray meets the cylinder.
  vec2 o = vLocal.xz;
  vec2 d = normalize(rd.xz);
  float b = dot(o, d);
  float t = -b + sqrt(max(b * b - dot(o, o) + R * R, 0.0));
  float h = vLocal.y + rd.y * t / max(length(rd.xz), 1e-3);
  vec2 hit = o + d * t;
  vec4 m = paint(atan(hit.x, -hit.y), h);
  float fres = 0.04 + 0.96 * pow(1.0 - abs(rd.y), 5.0);
  float r = length(vLocal.xz);
  vec3 c = ${o.base} + ${o.pool} * exp(-r * r / 40.0);
  c += m.rgb * m.a * fres * ${o.reflect.toFixed(2)};
  float edge = smoothstep(R * 0.95, R * 0.55, r);
  gl_FragColor = vec4(c, edge * uPresence);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
}

/** Drifting specks: snow, dust, marine snow, sparks. */
export const motesVertex = /* glsl */ `
uniform float uTime;
uniform vec3 uVelocity;
uniform float uSize;
uniform vec3 uBox;
attribute float aSeed;
varying float vSeed;
varying float vFade;
void main() {
  vec3 p = position + uVelocity * uTime * (0.6 + aSeed * 0.8);
  p.x += sin(uTime * 0.5 + aSeed * 40.0) * 0.6;
  // Wrap inside the box so the specks never run out.
  p = mod(p + uBox * 0.5, uBox) - uBox * 0.5;
  vSeed = aSeed;
  vFade = smoothstep(0.5, 0.35, max(abs(p.x) / uBox.x, max(abs(p.y) / uBox.y, abs(p.z) / uBox.z)));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.5 + aSeed) * (12.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

export const motesFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uPresence;
uniform float uTime;
varying float vSeed;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d);
  float twinkle = 0.7 + 0.3 * sin(uTime * (1.0 + vSeed * 2.0) + vSeed * 50.0);
  gl_FragColor = vec4(uColor * twinkle, a * vFade * uPresence);
}
`;
