import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, CylinderGeometry, ShaderMaterial } from 'three';
import { seeded } from '../../lib/math';
import { sharedUniforms } from '../uniforms';

const RADIUS = 4.2;
const DEPTH = 7;

/** Sum of directional waves; the same function lifts the vertices and shades the crests. */
const waves = /* glsl */ `
uniform float uTime;
vec3 wave(vec2 p) {
  float h = 0.0;
  vec2 d = vec2(0.0);
  vec4 dirs[4];
  dirs[0] = vec4(normalize(vec2(1.0, 0.3)), 1.1, 0.16);
  dirs[1] = vec4(normalize(vec2(-0.4, 1.0)), 1.7, 0.08);
  dirs[2] = vec4(normalize(vec2(0.7, -0.8)), 2.9, 0.045);
  dirs[3] = vec4(normalize(vec2(-1.0, -0.2)), 4.3, 0.025);
  for (int i = 0; i < 4; i++) {
    vec2 dir = dirs[i].xy;
    float k = dirs[i].z;
    float a = dirs[i].w;
    float ph = dot(dir, p) * k - uTime * sqrt(9.8 * k) * 0.55;
    h += a * sin(ph);
    d += dir * a * k * cos(ph);
  }
  return vec3(h, d);
}
`;

const surfaceVertex = /* glsl */ `
${waves}
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vHeight;
void main() {
  vec3 p = position;
  vec3 w = wave(p.xz);
  float edge = smoothstep(${RADIUS.toFixed(1)}, ${(RADIUS - 0.8).toFixed(1)}, length(p.xz));
  p.y += w.x * edge;
  vHeight = w.x;
  vNormalW = normalize(mat3(modelMatrix) * normalize(vec3(-w.y * edge, 1.0, -w.z * edge)));
  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const surfaceFragment = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uAmbTop;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vHeight;
void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorld);
  float fres = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 deep = vec3(0.0, 0.07, 0.16);
  vec3 shallow = vec3(0.02, 0.32, 0.45);
  vec3 body = mix(deep, shallow, smoothstep(-0.15, 0.25, vHeight));
  vec3 sky = mix(vec3(0.35, 0.65, 0.85), uAmbTop, 0.4);
  vec3 col = mix(body, sky, fres);
  vec3 H = normalize(uSunDir + V);
  col += vec3(1.0, 0.97, 0.9) * pow(max(dot(N, H), 0.0), 220.0) * 3.0;
  float foam = smoothstep(0.14, 0.26, vHeight);
  col = mix(col, vec3(0.92, 0.97, 1.0), foam * 0.7);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const columnVertex = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
varying vec3 vNormalW;
void main() {
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/** Water seen from outside: blue near the surface, black in the deep, caustics and light shafts. */
const columnFragment = /* glsl */ `
uniform float uTime;
varying vec3 vLocal;
varying vec3 vWorld;
varying vec3 vNormalW;
float caustic(vec2 p) {
  float c = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    p = vec2(p.x + sin(p.y * 1.7 + uTime * 0.6 + fi), p.y + cos(p.x * 1.3 - uTime * 0.5 + fi * 2.0));
    c += 0.5 / length(fract(p * 0.5) - 0.5 + 0.0001) * 0.02;
  }
  return clamp(c, 0.0, 1.0);
}
void main() {
  float depth = clamp(-vLocal.y / ${DEPTH.toFixed(1)}, 0.0, 1.0);
  vec3 top = vec3(0.03, 0.36, 0.52);
  vec3 bottom = vec3(0.0, 0.01, 0.04);
  vec3 col = mix(top, bottom, pow(depth, 0.6));
  float angle = atan(vLocal.z, vLocal.x);
  vec2 uv = vec2(angle * ${RADIUS.toFixed(1)}, vLocal.y);
  col += vec3(0.5, 0.85, 1.0) * caustic(uv * 1.4) * (1.0 - depth) * 0.6;
  float shafts = pow(0.5 + 0.5 * sin(angle * 9.0 + uTime * 0.15 + sin(angle * 3.0) * 2.0), 6.0);
  col += vec3(0.4, 0.7, 0.9) * shafts * (1.0 - depth) * 0.25;
  vec3 V = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - abs(dot(normalize(vNormalW), V)), 2.0);
  col += vec3(0.2, 0.5, 0.7) * rim * 0.35 * (1.0 - depth);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const glowVertex = /* glsl */ `
uniform float uTime;
attribute float aSeed;
varying float vSeed;
void main() {
  vec3 p = position;
  p.y += sin(uTime * 0.4 + aSeed * 30.0) * 0.15;
  vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (6.0 + aSeed * 10.0) * (10.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

const glowFragment = /* glsl */ `
uniform float uTime;
varying float vSeed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  float pulse = 0.55 + 0.45 * sin(uTime * (0.8 + vSeed) + vSeed * 20.0);
  vec3 col = mix(vec3(0.2, 0.9, 1.0), vec3(0.6, 0.4, 1.0), vSeed);
  gl_FragColor = vec4(col * a * pulse, 1.0);
}
`;

/**
 * 03.4 — A window cut into the ocean, after OCEAN: The Deep: a disc of
 * moving sea with foam on the crests, hanging over a column that sinks from
 * sunlit blue into the dark, where bioluminescent specks pulse.
 */
export function OceanWindow() {
  const { surface, surfaceGeometry, column, columnGeometry, glow, glowGeometry, time } = useMemo(() => {
    const time = { value: 0 };
    const surfaceGeometry = new CircleGeometry(RADIUS, 160);
    surfaceGeometry.rotateX(-Math.PI / 2);
    // CircleGeometry only has rim vertices: rebuild it as a dense grid clipped to the disc.
    const grid: number[] = [];
    const index: number[] = [];
    const n = 120;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      let x = (i / n - 0.5) * 2 * RADIUS;
      let z = (j / n - 0.5) * 2 * RADIUS;
      const r = Math.hypot(x, z);
      if (r > RADIUS) {
        x *= RADIUS / r;
        z *= RADIUS / r;
      }
      grid.push(x, 0, z);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      index.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
    }
    const disc = new BufferGeometry();
    disc.setAttribute('position', new BufferAttribute(new Float32Array(grid), 3));
    disc.setIndex(index);
    surfaceGeometry.dispose();

    const surface = new ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms: { uTime: time, uSunDir: sharedUniforms.uSunDir, uAmbTop: sharedUniforms.uAmbTop },
    });

    const columnGeometry = new CylinderGeometry(RADIUS, RADIUS * 0.82, DEPTH, 96, 1, true);
    columnGeometry.translate(0, -DEPTH / 2, 0);
    const column = new ShaderMaterial({ vertexShader: columnVertex, fragmentShader: columnFragment, uniforms: { uTime: time } });

    const rand = seeded(31);
    const count = 140;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      // Drifting in the dark water around the deep end of the column.
      const r = RADIUS * (1.05 + rand() * 0.7);
      positions.set([Math.cos(a) * r, -DEPTH * (0.45 + rand() * 0.5), Math.sin(a) * r], i * 3);
      seeds[i] = rand();
    }
    const glowGeometry = new BufferGeometry();
    glowGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    glowGeometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    const glow = new ShaderMaterial({
      vertexShader: glowVertex,
      fragmentShader: glowFragment,
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    return { surface, surfaceGeometry: disc, column, columnGeometry, glow, glowGeometry, time };
  }, []);

  useFrame(({ clock }) => {
    time.value = clock.elapsedTime;
  });

  return (
    <group rotation={[0.32, -0.3, 0]} position={[0, 1.4, 0]} scale={0.55}>
      <mesh geometry={surfaceGeometry} material={surface} />
      <mesh geometry={columnGeometry} material={column} />
      <points geometry={glowGeometry} material={glow} />
    </group>
  );
}
