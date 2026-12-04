import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshStandardMaterial, type Group } from 'three';
import { EXPERTISE } from '../../content/site';

/**
 * 06 — The technical ground as altitude layers: one thin ring per field,
 * stacked in the stratosphere, each carrying one bead per tool the code uses.
 */
export function ExpertiseStrata() {
  const root = useRef<Group>(null);
  const materials = useMemo(
    () => ({
      ring: new MeshStandardMaterial({ color: '#dfe9ff', metalness: 0.6, roughness: 0.3 }),
      bead: new MeshStandardMaterial({ color: '#ffffff', emissive: '#9cc6f2', emissiveIntensity: 0.8, roughness: 0.3 }),
    }),
    [],
  );

  useFrame(({ clock }) => {
    root.current?.children.forEach((layer, i) => {
      layer.rotation.y = clock.elapsedTime * (0.04 + i * 0.012) * (i % 2 ? -1 : 1);
    });
  });

  return (
    <group ref={root} rotation={[0.18, 0, 0.06]}>
      {EXPERTISE.map((group, i) => {
        const radius = 2.4 + i * 0.75;
        const y = 3 - i * 1.15;
        return (
          <group key={group.title.en} position={[0, y, 0]}>
            <mesh material={materials.ring} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[radius, 0.018, 8, 160]} />
            </mesh>
            {group.items.map((item, k) => {
              const a = (k / group.items.length) * Math.PI * 2 + i;
              return (
                <mesh key={item.name} material={materials.bead} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
                  <sphereGeometry args={[0.09 + item.projects.length * 0.018, 20, 14]} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
