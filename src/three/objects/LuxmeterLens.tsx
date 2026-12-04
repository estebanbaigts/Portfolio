import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshPhysicalMaterial, MeshStandardMaterial, type Group } from 'three';

const KNURLS = 64;

/**
 * 04.2 — A webcam lens reading the light: a machined barrel, a coated glass
 * element and a ring that brightens and dims like a meter needle.
 */
export function LuxmeterLens() {
  const root = useRef<Group>(null);
  const { materials } = useMemo(
    () => ({
      materials: {
        body: new MeshStandardMaterial({ color: '#1d1f24', roughness: 0.55, metalness: 0.4 }),
        alu: new MeshStandardMaterial({ color: '#d9dbe0', roughness: 0.25, metalness: 1 }),
        glass: new MeshPhysicalMaterial({ color: '#0b1020', roughness: 0.04, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] }),
        meter: new MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffcf70', emissiveIntensity: 1, roughness: 0.4 }),
      },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.3) * 0.35 - 0.35;
      root.current.rotation.x = Math.sin(t * 0.21) * 0.12 + 0.12;
    }
    // A slow, uneven reading, like a room whose light changes.
    materials.meter.emissiveIntensity = 0.6 + (Math.sin(t * 0.9) * 0.5 + 0.5) * (0.8 + Math.sin(t * 2.3) * 0.2) * 1.6;
  });

  return (
    <group ref={root}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={materials.body} position={[0, -0.6, 0]}>
          <cylinderGeometry args={[1.55, 1.7, 2.2, 72]} />
        </mesh>
        <mesh material={materials.alu} position={[0, 0.6, 0]}>
          <cylinderGeometry args={[1.62, 1.62, 0.3, 72]} />
        </mesh>
        {Array.from({ length: KNURLS }, (_, i) => {
          const a = (i / KNURLS) * Math.PI * 2;
          return (
            <mesh key={i} material={materials.body} position={[Math.cos(a) * 1.74, -0.9, Math.sin(a) * 1.74]} rotation={[0, -a, 0]}>
              <boxGeometry args={[0.06, 0.7, 0.1]} />
            </mesh>
          );
        })}
        <mesh material={materials.meter} position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.035, 12, 120]} />
        </mesh>
        <mesh material={materials.glass} position={[0, 0.5, 0]} scale={[1, 0.32, 1]}>
          <sphereGeometry args={[1.32, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    </group>
  );
}
