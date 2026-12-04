import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { ExtrudeGeometry, MeshStandardMaterial, Path, Shape, type Group } from 'three';

/** An arch: a slab with a round-headed opening, like a gate left in the sky. */
function archGeometry(width: number, height: number, depth: number, opening: number) {
  const s = new Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.closePath();
  const r = opening / 2;
  const hole = new Path();
  const top = height - width * 0.22 - r;
  hole.moveTo(-r, 0);
  hole.lineTo(r, 0);
  hole.lineTo(r, top);
  hole.absarc(0, top, r, 0, Math.PI, false);
  hole.lineTo(-r, 0);
  s.holes.push(hole);
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 32 });
  g.translate(0, -height / 2, -depth / 2);
  return g;
}

interface Piece {
  kind: 'arch' | 'slab' | 'sphere';
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  material: 'plaster' | 'sky' | 'warm';
  phase: number;
}

const PIECES: Piece[] = [
  { kind: 'arch', position: [0.6, 0.2, 0], rotation: [0, -0.35, 0], scale: 1, material: 'plaster', phase: 0 },
  { kind: 'arch', position: [-2.6, 1.4, -4.5], rotation: [0, 0.4, 0], scale: 0.7, material: 'plaster', phase: 1.3 },
  { kind: 'slab', position: [0.4, -2.75, 0.4], rotation: [0, -0.35, 0], scale: 1, material: 'plaster', phase: 0.4 },
  { kind: 'slab', position: [3.6, 2.6, -2.2], rotation: [0.25, 0.6, 0.1], scale: 0.45, material: 'warm', phase: 2.1 },
  { kind: 'sphere', position: [2.4, -0.9, 1.4], rotation: [0, 0, 0], scale: 0.75, material: 'sky', phase: 0.8 },
  { kind: 'sphere', position: [-1.9, -1.6, 2.2], rotation: [0, 0, 0], scale: 0.32, material: 'warm', phase: 2.7 },
  { kind: 'sphere', position: [-3.6, 3.2, -1.5], rotation: [0, 0, 0], scale: 0.45, material: 'plaster', phase: 1.9 },
  { kind: 'slab', position: [-4.2, -0.4, -1], rotation: [0, 0.9, 1.45], scale: 0.55, material: 'sky', phase: 3.1 },
];

/**
 * 02 — A floating architecture: arches, slabs and spheres hanging in a calm
 * sky, drifting slowly as if weightless.
 */
export function FloatingObjects() {
  const root = useRef<Group>(null);
  const { arch, materials } = useMemo(
    () => ({
      arch: archGeometry(3, 4.6, 0.7, 1.5),
      materials: {
        plaster: new MeshStandardMaterial({ color: '#f3efe8', roughness: 0.92 }),
        sky: new MeshStandardMaterial({ color: '#9cc0ee', roughness: 0.35, metalness: 0.05 }),
        warm: new MeshStandardMaterial({ color: '#e8b996', roughness: 0.6 }),
      },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    root.current?.children.forEach((child, i) => {
      const piece = PIECES[i];
      child.position.y = piece.position[1] + Math.sin(t * 0.5 + piece.phase) * 0.18;
      child.rotation.y = piece.rotation[1] + Math.sin(t * 0.2 + piece.phase) * 0.08;
    });
    if (root.current) root.current.rotation.y = Math.sin(t * 0.07) * 0.12;
  });

  return (
    <group ref={root}>
      {PIECES.map((p, i) => {
        const material = materials[p.material];
        if (p.kind === 'arch') return <mesh key={i} geometry={arch} material={material} position={p.position} rotation={p.rotation} scale={p.scale} />;
        if (p.kind === 'slab')
          return (
            <RoundedBox key={i} args={[4.2, 0.5, 2.4]} radius={0.12} smoothness={3} material={material} position={p.position} rotation={p.rotation} scale={p.scale} />
          );
        return (
          <mesh key={i} material={material} position={p.position} scale={p.scale}>
            <sphereGeometry args={[1, 48, 32]} />
          </mesh>
        );
      })}
    </group>
  );
}
