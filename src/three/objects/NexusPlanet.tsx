import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, DoubleSide, ShaderMaterial, type Group, type Mesh } from 'three';
import { sharedUniforms } from '../uniforms';

const planetVertex = /* glsl */ `
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/** fBm bands on the sphere, lit by the sun of the current atmosphere. */
const planetFragment = /* glsl */ `
uniform sampler3D uNoise;
uniform vec3 uSunDir;
uniform float uTime;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vWorld;

float fbm(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * texture(uNoise, p).r;
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 p = normalize(vLocal);
  float warp = fbm(p * 0.35 + vec3(uTime * 0.004, 0.0, 0.0));
  float bands = sin(p.y * 9.0 + warp * 7.0) * 0.5 + 0.5;
  vec3 deep = vec3(0.04, 0.05, 0.28);
  vec3 mid = vec3(0.22, 0.3, 0.95);
  vec3 pale = vec3(0.78, 0.74, 1.0);
  vec3 color = mix(deep, mid, smoothstep(0.2, 0.7, bands));
  color = mix(color, pale, smoothstep(0.72, 0.95, bands * warp * 1.6));

  vec3 n = normalize(vNormalW);
  float light = clamp(dot(n, uSunDir) * 0.85 + 0.15, 0.0, 1.0);
  vec3 view = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0);
  color = color * (0.08 + light * 1.1) + vec3(0.35, 0.45, 1.0) * rim * 0.6;

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const haloFragment = /* glsl */ `
uniform vec3 uSunDir;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 view = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - abs(dot(normalize(vNormalW), view)), 2.5);
  float lit = clamp(dot(normalize(vNormalW), uSunDir) * 0.6 + 0.5, 0.15, 1.0);
  gl_FragColor = vec4(vec3(0.3, 0.42, 1.0) * rim * lit * 1.4, 1.0);
}
`;

/** Thin rings with gaps, banded by radius. */
const ringFragment = /* glsl */ `
uniform float uInner;
uniform float uOuter;
varying vec3 vLocal;
float hash(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float r = (length(vLocal.xy) - uInner) / (uOuter - uInner);
  float lane = floor(r * 60.0);
  float density = hash(lane) * 0.7 + 0.3;
  density *= smoothstep(0.0, 0.08, r) * smoothstep(1.0, 0.85, r);
  density *= step(0.08, abs(r - 0.62));
  vec3 color = mix(vec3(0.55, 0.62, 1.0), vec3(0.95, 0.9, 1.0), hash(lane + 3.0));
  gl_FragColor = vec4(color * density, density * 0.85);
}
`;

/**
 * 03.5 — A planet in Nexus' blue: fBm cloud bands, an atmosphere glow and a
 * ring, all in hand-written GLSL, with a moon on its orbit.
 */
export function NexusPlanet() {
  const spin = useRef<Mesh>(null);
  const moon = useRef<Group>(null);
  const materials = useMemo(
    () => ({
      planet: new ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        uniforms: { uNoise: sharedUniforms.uNoise, uSunDir: sharedUniforms.uSunDir, uTime: sharedUniforms.uTime },
      }),
      halo: new ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: haloFragment,
        uniforms: { uSunDir: sharedUniforms.uSunDir },
        side: BackSide,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
      ring: new ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: ringFragment,
        uniforms: { uInner: { value: 2.9 }, uOuter: { value: 4.6 } },
        side: DoubleSide,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
      }),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (spin.current) spin.current.rotation.y = t * 0.05;
    if (moon.current) moon.current.rotation.y = t * 0.18;
  });

  return (
    <group rotation={[0.25, 0, -0.32]}>
      <mesh ref={spin} material={materials.planet}>
        <sphereGeometry args={[2.2, 96, 64]} />
      </mesh>
      <mesh material={materials.halo} scale={1.16}>
        <sphereGeometry args={[2.2, 64, 48]} />
      </mesh>
      <mesh material={materials.ring} rotation={[-Math.PI / 2 + 0.05, 0, 0]}>
        <ringGeometry args={[2.9, 4.6, 160, 1]} />
      </mesh>
      <group ref={moon}>
        <mesh position={[6, 0.6, 0]}>
          <sphereGeometry args={[0.28, 32, 24]} />
          <meshStandardMaterial color="#c9cfff" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
