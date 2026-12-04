import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshPhysicalMaterial, MeshStandardMaterial, type Group, type Mesh } from 'three';
import { rig } from '../../state/rig';

const MODULES = 9;

/**
 * 04.1 — A floating companion in Yumi's spirit: a soft body with two eyes
 * that blink and follow the pointer, and his modules orbiting like a halo.
 */
export function YumiCompanion() {
  const body = useRef<Group>(null);
  const eyes = useRef<Mesh[]>([]);
  const halo = useRef<Group>(null);
  const materials = useMemo(
    () => ({
      skin: new MeshPhysicalMaterial({ color: '#f5f1ff', roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.25, sheen: 1, sheenColor: '#c9b8ff', sheenRoughness: 0.5 }),
      eye: new MeshStandardMaterial({ color: '#120d24', roughness: 0.2 }),
      cheek: new MeshStandardMaterial({ color: '#ffb3c8', roughness: 0.8, transparent: true, opacity: 0.55 }),
      module: new MeshStandardMaterial({ color: '#b9a8ff', emissive: '#6a52e0', emissiveIntensity: 0.6, roughness: 0.3 }),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (body.current) {
      body.current.position.y = Math.sin(t * 1.1) * 0.22;
      // Squash a little at the bottom of each bob.
      const squash = 1 + Math.sin(t * 2.2 - 1.2) * 0.025;
      body.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      body.current.rotation.y = rig.pointer.x * 0.45;
      body.current.rotation.x = -rig.pointer.y * 0.25;
    }
    // A blink every few seconds.
    const phase = t % 4.2;
    const blink = phase < 0.14 ? Math.abs(Math.cos((phase / 0.14) * Math.PI)) : 1;
    eyes.current.forEach((e) => e && (e.scale.y = Math.max(blink, 0.08)));
    if (halo.current) halo.current.rotation.y = t * 0.25;
  });

  return (
    <group scale={0.72}>
      <group ref={body}>
        <mesh material={materials.skin} scale={[1.25, 1.12, 1.15]}>
          <sphereGeometry args={[1.5, 96, 64]} />
        </mesh>
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.5, 0.18, 1.62]} rotation={[0, s * 0.28, 0]}>
            <mesh
              ref={(m) => {
                if (m) eyes.current[i] = m;
              }}
              material={materials.eye}
            >
              <capsuleGeometry args={[0.13, 0.26, 8, 16]} />
            </mesh>
            <mesh material={materials.cheek} position={[s * 0.32, -0.42, -0.08]} scale={[1, 0.6, 0.3]}>
              <sphereGeometry args={[0.16, 16, 12]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={halo} rotation={[0.35, 0, 0.12]}>
        {Array.from({ length: MODULES }, (_, i) => {
          const a = (i / MODULES) * Math.PI * 2;
          return (
            <mesh key={i} material={materials.module} position={[Math.cos(a) * 3.3, Math.sin(a * 2) * 0.15, Math.sin(a) * 3.3]}>
              <boxGeometry args={[0.32, 0.32, 0.32]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
