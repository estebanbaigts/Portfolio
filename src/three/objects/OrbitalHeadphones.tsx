import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, MeshStandardMaterial, TubeGeometry, Vector3, type Group } from 'three';

/** One ear cup: aluminium shell, matte cap and a soft cushion facing in. */
function Cup({ side, materials }: { side: 1 | -1; materials: Record<'shell' | 'alu' | 'cushion', MeshStandardMaterial> }) {
  return (
    <group rotation={[0, 0, (side * Math.PI) / 2]}>
      <mesh material={materials.shell}>
        <cylinderGeometry args={[0.95, 1.02, 0.55, 64]} />
      </mesh>
      <mesh material={materials.alu} position={[0, -0.29, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.04, 64]} />
      </mesh>
      <mesh material={materials.cushion} position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.24, 24, 64]} />
      </mesh>
    </group>
  );
}

/**
 * 03.4 — A pair of headphones in the spirit of ORBITAL One, built in code
 * like the original: band, sliders and cups, slowly turning and opening.
 */
export function OrbitalHeadphones() {
  const root = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);

  const { band, materials } = useMemo(() => {
    const arc = new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (i / 12);
      return new Vector3(Math.cos(a) * 1.95, Math.sin(a) * 2.25, 0);
    }));
    return {
      band: new TubeGeometry(arc, 96, 0.13, 20, false),
      materials: {
        shell: new MeshStandardMaterial({ color: '#3a3d45', roughness: 0.38, metalness: 0.35, envMapIntensity: 1.5 }),
        alu: new MeshStandardMaterial({ color: '#d4d6db', roughness: 0.22, metalness: 1 }),
        cushion: new MeshStandardMaterial({ color: '#17181b', roughness: 0.95 }),
      },
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) root.current.rotation.y = Math.sin(t * 0.25) * 0.6 - 0.3;
    const open = 0.15 + (Math.sin(t * 0.6) * 0.5 + 0.5) * 0.25;
    if (left.current) left.current.position.x = -1.95 - open;
    if (right.current) right.current.position.x = 1.95 + open;
  });

  return (
    <group ref={root} rotation={[0.1, 0, -0.08]} scale={0.85}>
      <group position={[0, -0.6, 0]}>
        <mesh geometry={band} material={materials.shell} />
        {[-1, 1].map((s) => (
          <mesh key={s} material={materials.alu} position={[s * 1.95, -0.35, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.8, 16]} />
          </mesh>
        ))}
        <group ref={left} position={[-2.1, -1.1, 0]}>
          <Cup side={-1} materials={materials} />
        </group>
        <group ref={right} position={[2.1, -1.1, 0]}>
          <Cup side={1} materials={materials} />
        </group>
      </group>
    </group>
  );
}
