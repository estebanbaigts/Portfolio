import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import { MeshStandardMaterial, type Group } from 'three';

/**
 * 03.3 — Liquid chrome in the dark, after Void's sphere: a displaced mirror
 * ball reflecting the studio light panels, with a thin orbit around it.
 */
export function VoidBlob() {
  const orbit = useRef<Group>(null);
  const ringMaterial = useMemo(() => new MeshStandardMaterial({ color: '#e6e8ee', metalness: 1, roughness: 0.15 }), []);

  useFrame(({ clock }) => {
    if (orbit.current) {
      orbit.current.rotation.z = clock.elapsedTime * 0.12;
      orbit.current.rotation.x = 1.2 + Math.sin(clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group scale={0.85}>
      <mesh>
        <icosahedronGeometry args={[2.1, 48]} />
        <MeshDistortMaterial color="#d4d8e2" metalness={0.9} roughness={0.3} envMapIntensity={2.2} distort={0.34} speed={1.3} />
      </mesh>
      <group ref={orbit}>
        <mesh material={ringMaterial}>
          <torusGeometry args={[3.4, 0.012, 8, 200]} />
        </mesh>
        <mesh material={ringMaterial} position={[3.4, 0, 0]}>
          <sphereGeometry args={[0.12, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
}
