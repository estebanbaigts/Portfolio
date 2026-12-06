import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, MeshStandardMaterial, Path, Shape, type Group, type Mesh } from 'three';

/**
 * Tooth outline around a pitch circle: trapezoidal teeth, `phase` turns the
 * pattern. Internal gears point their teeth inward.
 */
function toothPoints(teeth: number, pitch: number, depth: number, phase: number, inward: boolean) {
  const pts: [number, number][] = [];
  const step = (Math.PI * 2) / teeth;
  const tip = inward ? pitch - depth * 0.5 : pitch + depth * 0.5;
  const root = inward ? pitch + depth * 0.5 : pitch - depth * 0.5;
  for (let i = 0; i < teeth; i++) {
    const a = i * step + phase;
    // root → flank → tip land → flank → root
    const segs: [number, number][] = [
      [a - step * 0.5, root],
      [a - step * 0.22, root],
      [a - step * 0.12, tip],
      [a + step * 0.12, tip],
      [a + step * 0.22, root],
    ];
    for (const [ang, r] of segs) pts.push([Math.cos(ang) * r, Math.sin(ang) * r]);
  }
  return pts;
}

const extrude = (shape: Shape, depth: number) => {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  return g;
};

function spurGear(teeth: number, pitch: number, depth: number, phase: number, bore: number) {
  const s = new Shape();
  toothPoints(teeth, pitch, depth, phase, false).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const hole = new Path();
  hole.absarc(0, 0, bore, 0, Math.PI * 2, true);
  s.holes.push(hole);
  // Lightening holes, as machined.
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const h = new Path();
    h.absarc(Math.cos(a) * pitch * 0.55, Math.sin(a) * pitch * 0.55, pitch * 0.16, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return extrude(s, 0.34);
}

function ringGear(teeth: number, pitch: number, depth: number, outer: number) {
  const s = new Shape();
  s.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new Path();
  toothPoints(teeth, pitch, depth, 0, true)
    .reverse()
    .forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y)));
  hole.closePath();
  s.holes.push(hole);
  return extrude(s, 0.5);
}

const RING_PITCH = 3;
const PLANET_PITCH = 1.5;

/**
 * 03.4 — Automata's planetary train, rebuilt: a 36-tooth ring gear and two
 * 18-tooth planets on a turning carrier. With half the ring's teeth, each
 * planet spins backwards as fast as the carrier turns, and stays in mesh.
 */
export function AutomataGears() {
  const carrier = useRef<Group>(null);
  const planets = useRef<Mesh[]>([]);
  const { ring, planet, brass, steel, dark } = useMemo(
    () => ({
      ring: ringGear(36, RING_PITCH, 0.32, RING_PITCH + 0.55),
      // Teeth sit half a pitch off so they fall into the ring's gaps.
      planet: spurGear(18, PLANET_PITCH, 0.32, Math.PI / 18, 0.2),
      brass: new MeshStandardMaterial({ color: '#d39a58', metalness: 0.75, roughness: 0.34, envMapIntensity: 1.6 }),
      steel: new MeshStandardMaterial({ color: '#c4c7cd', metalness: 0.7, roughness: 0.28, envMapIntensity: 1.6 }),
      dark: new MeshStandardMaterial({ color: '#2a201b', metalness: 0.6, roughness: 0.5 }),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const theta = clock.elapsedTime * 0.35;
    if (carrier.current) carrier.current.rotation.z = theta;
    planets.current.forEach((p) => p && (p.rotation.z = -2 * theta));
  });

  return (
    <group rotation={[-0.5, 0.55, 0.1]} scale={0.78}>
      <mesh geometry={ring} material={brass} />
      <mesh material={dark} position={[0, 0, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[RING_PITCH + 0.55, RING_PITCH + 0.55, 0.12, 72]} />
      </mesh>
      <group ref={carrier}>
        {[1, -1].map((side, i) => (
          <mesh
            key={side}
            ref={(m) => {
              if (m) planets.current[i] = m;
            }}
            geometry={planet}
            material={steel}
            position={[side * (RING_PITCH - PLANET_PITCH), 0, 0]}
          />
        ))}
        <mesh material={dark} position={[0, 0, 0.32]}>
          <boxGeometry args={[RING_PITCH * 2 - 0.6, 0.42, 0.12]} />
        </mesh>
        <mesh material={brass} position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.3, 32]} />
        </mesh>
      </group>
    </group>
  );
}
