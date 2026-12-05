import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { IcosahedronGeometry, Matrix4, ShaderMaterial, Vector3, Vector4, type Mesh } from 'three';
import { rig } from '../../state/rig';
import { voidBlobFragment, voidBlobVertex } from '../shaders/void';

/** The uniforms of Void's blob, with its "entry" preset. */
function blobUniforms(amp: number, freq: number, irid: number, seed: number) {
  return {
    uTime: { value: 0 },
    uAmp: { value: amp },
    uFreq: { value: freq },
    uRidge: { value: 0 },
    uShape: { value: 0 },
    uTwist: { value: 0 },
    uSeed: { value: seed },
    uHit: { value: new Vector3(0, 0, 1) },
    uHitStrength: { value: 0 },
    uHitRadius: { value: 0.55 },
    uRipples: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 1, -100)) },
    uRippleAmp: { value: 0.045 },
    uIrid: { value: irid },
    uLines: { value: 0 },
    uOpacity: { value: 1 },
    uDark: { value: 0 },
    uGlow: { value: 0.25 },
    uLightPos: { value: new Vector3(2, 2, 3) },
    uEnvRot: { value: 0 },
    uEnvWarm: { value: 0.6 },
  };
}

const SATELLITES = [
  { radius: 2.1, speed: 0.22, phase: 0.4, tilt: 0.35, size: 0.2 },
  { radius: 2.6, speed: -0.15, phase: 2.6, tilt: -0.5, size: 0.12 },
  { radius: 1.75, speed: 0.31, phase: 4.4, tilt: 0.9, size: 0.085 },
];

/** Seconds each body is held before easing into the next, as in Void's morph lab. */
const MORPH_PERIOD = 3.4;

/**
 * 03.3 — Void's own liquid chrome: its vertex shader (shape morphs,
 * domain-warped noise, finite-difference normals) and its procedural studio
 * reflections, with the three droplets that orbit it on the original site.
 */
export function VoidBlob() {
  const core = useRef<Mesh>(null);
  const drops = useRef<Mesh[]>([]);
  const { geometry, material, satellites } = useMemo(() => {
    const geometry = new IcosahedronGeometry(1, 64);
    const material = new ShaderMaterial({ vertexShader: voidBlobVertex, fragmentShader: voidBlobFragment, uniforms: blobUniforms(0.16, 1.35, 0.35, 0) });
    const satellites = SATELLITES.map(
      (s) => new ShaderMaterial({ vertexShader: voidBlobVertex, fragmentShader: voidBlobFragment, uniforms: blobUniforms(0.12, 1.1, 0.5, s.phase * 10) }),
    );
    return { geometry, material, satellites };
  }, []);
  const tmp = useMemo(() => ({ m: new Matrix4(), v: new Vector3() }), []);
  const clock = useRef({ time: 0, morph: 0 });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const c = clock.current;
    c.time += dt * 0.35;
    c.morph += dt;
    const u = material.uniforms;
    u.uTime.value = c.time;
    // Hold each body, then ease to the next: sphere, cube, octahedron, bloom.
    const step = c.morph / MORPH_PERIOD;
    const k = Math.min(1, (step % 1) / 0.35);
    u.uShape.value = Math.floor(step) + k * k * (3 - 2 * k);
    u.uEnvRot.value = c.time * 0.12 + rig.pointer.x * 0.3;
    u.uLightPos.value.set(rig.pointer.x * 4, rig.pointer.y * 3, 3.5);

    if (core.current) {
      core.current.rotation.y += dt * 0.1;
      core.current.rotation.x = -rig.pointer.y * 0.35;
      // The surface reaches toward the pointer, as on the site.
      tmp.m.copy(core.current.matrixWorld).invert();
      tmp.v.set(rig.pointer.x, rig.pointer.y, 1).normalize().transformDirection(tmp.m);
      u.uHit.value.lerp(tmp.v, 1 - Math.exp(-dt * 10)).normalize();
      u.uHitStrength.value = 0.35 + Math.hypot(rig.pointer.x, rig.pointer.y) * 0.4;
    }

    satellites.forEach((m, i) => {
      const s = SATELLITES[i];
      m.uniforms.uTime.value = c.time * 1.3;
      m.uniforms.uEnvRot.value = u.uEnvRot.value;
      m.uniforms.uLightPos.value.copy(u.uLightPos.value);
      const a = c.morph * s.speed + s.phase;
      drops.current[i]?.position.set(Math.cos(a) * s.radius, Math.sin(a) * s.radius * Math.sin(s.tilt), Math.sin(a) * s.radius * Math.cos(s.tilt));
    });
  });

  return (
    <group scale={1.5}>
      <mesh ref={core} geometry={geometry} material={material} />
      {satellites.map((m, i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            if (mesh) drops.current[i] = mesh;
          }}
          geometry={geometry}
          material={m}
          scale={SATELLITES[i].size}
        />
      ))}
    </group>
  );
}
