import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { BoxGeometry, Color, InstancedMesh, MeshStandardMaterial, Object3D, type Mesh } from 'three';
import { seeded } from '../../lib/math';

const ARCH_RADIUS = 1.25;
const ARCH_SPRING = 1.1;
const TOKENS = 7;

/** Stones of a wall with a small round-headed gate in the middle. */
function buildStones() {
  const rand = seeded(11);
  const stones: { x: number; y: number; w: number; h: number; d: number }[] = [];
  const rows = 9;
  const h = 0.62;
  for (let r = 0; r < rows; r++) {
    let x = -6.5 + (r % 2 ? 0.45 : 0);
    const y = -2.6 + r * h;
    while (x < 6.5) {
      const w = 0.8 + rand() * 0.7;
      const cx = x + w / 2;
      const inGate = Math.abs(cx) < ARCH_RADIUS + 0.25 && (y < ARCH_SPRING || Math.hypot(cx, y - ARCH_SPRING) < ARCH_RADIUS + 0.5);
      // The top row is crenellated.
      const crenel = r === rows - 1 && Math.floor((cx + 7) / 1.1) % 2 === 1;
      if (!inGate && !crenel) stones.push({ x: cx, y, w: w - 0.05, h: h - 0.05, d: 1 + rand() * 0.12 });
      x += w;
    }
  }
  // Voussoirs around the opening.
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1)) * Math.PI;
    stones.push({ x: Math.cos(a) * (ARCH_RADIUS + 0.22), y: ARCH_SPRING + Math.sin(a) * (ARCH_RADIUS + 0.22), w: 0.32, h: 0.5, d: 1.15 });
  }
  return stones;
}

/**
 * 04.3 — The postern: a small gate in a wall. Warm tokens (the real data)
 * walk up to it; only cold labels come out on the other side.
 */
export function PoterneGate() {
  const tokens = useRef<Mesh[]>([]);
  const { stones, material, tokenMaterials, warm, cold } = useMemo(() => {
    const list = buildStones();
    const material = new MeshStandardMaterial({ color: '#7e8696', roughness: 0.95 });
    const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), material, list.length);
    const o = new Object3D();
    list.forEach((s, i) => {
      o.position.set(s.x, s.y, 0);
      o.scale.set(s.w, s.h, s.d);
      // Voussoirs point at the centre of the arch.
      o.rotation.set(0, 0, s.w === 0.32 ? Math.atan2(s.y - ARCH_SPRING, s.x) - Math.PI / 2 : 0);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    const warm = new Color('#ffb04f');
    const cold = new Color('#a8dcff');
    return {
      stones: mesh,
      material,
      warm,
      cold,
      tokenMaterials: Array.from({ length: TOKENS }, () => new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffb04f', emissiveIntensity: 0.9, roughness: 0.4 })),
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    tokens.current.forEach((m, i) => {
      if (!m) return;
      // Each token walks from the front, through the gate, to the back.
      const s = ((t * 0.16 + i / TOKENS) % 1) * 2 - 1;
      const z = s * 7;
      m.position.set(Math.sin(i * 2.4) * 0.35, -2.68 + Math.abs(Math.sin(t * 3 + i)) * 0.08, z);
      const k = Math.min(Math.max((-z + 0.6) / 1.2, 0), 1);
      const mat = tokenMaterials[i];
      mat.emissive.copy(warm).lerp(cold, k);
      mat.color.copy(mat.emissive);
      const fade = Math.min(1, (7 - Math.abs(z)) / 1.5);
      m.scale.setScalar(Math.max(fade, 0.001));
    });
  });

  return (
    <group rotation={[0, 0.75, 0]}>
      <primitive object={stones} />
      <mesh material={material} position={[0, -3.1, 0]}>
        <boxGeometry args={[13.6, 0.4, 1.6]} />
      </mesh>
      {tokenMaterials.map((mat, i) => (
        <RoundedBox
          key={i}
          ref={(m: Mesh | null) => {
            if (m) tokens.current[i] = m;
          }}
          args={[0.7, 0.32, 0.32]}
          radius={0.08}
          smoothness={2}
          material={mat}
        />
      ))}
    </group>
  );
}
