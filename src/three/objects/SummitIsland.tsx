import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, MeshStandardMaterial, type Group } from 'three';
import { seeded, smoothstep } from '../../lib/math';

const SIZE = 256;
const WIDTH = 9;
/** Vertical scale of the 4 452 m of relief in the tile (about 1.6× exaggerated). */
const RELIEF = 2.4;
const N = 220;

/** Value noise for the rock under the island and the fine detail of the slopes. */
function makeNoise(seed: number) {
  const rand = seeded(seed);
  const grid = new Float32Array(64 * 64).map(() => rand());
  const at = (x: number, y: number) => grid[(((y % 64) + 64) % 64) * 64 + (((x % 64) + 64) % 64)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const value = (x: number, y: number) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = smooth(x - x0), fy = smooth(y - y0);
    const a = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
    const b = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
    return a * (1 - fy) + b * fy;
  };
  return (x: number, y: number, octaves = 4) => {
    let v = 0, amp = 0.5, f = 1;
    for (let i = 0; i < octaves; i++) {
      v += value(x * f, y * f) * amp;
      f *= 2.03;
      amp *= 0.5;
    }
    return v;
  };
}

/**
 * Everest as a floating island: the real elevation tile exported from Summit
 * (AWS Terrain Tiles), cut into a disc. Snow settles where the slope is gentle
 * enough to hold it, bare rock shows on the faces, and a torn block of rock
 * hangs underneath.
 */
function buildIsland(heights: Uint16Array) {
  const noise = makeNoise(5);
  const sample = (u: number, v: number) => {
    const x = Math.min(SIZE - 1, Math.max(0, u * (SIZE - 1)));
    const y = Math.min(SIZE - 1, Math.max(0, v * (SIZE - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, SIZE - 1), y1 = Math.min(y0 + 1, SIZE - 1);
    const fx = x - x0, fy = y - y0;
    const h = (i: number, j: number) => heights[j * SIZE + i] / 65535;
    return (h(x0, y0) * (1 - fx) + h(x1, y0) * fx) * (1 - fy) + (h(x0, y1) * (1 - fx) + h(x1, y1) * fx) * fy;
  };

  // Two grids sharing the rim: the terrain on top, the rock underneath.
  const verts = (N + 1) * (N + 1);
  const pos = new Float32Array(verts * 2 * 3);
  const raw = new Float32Array(verts);
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const k = j * (N + 1) + i;
      let x = (i / N - 0.5) * WIDTH;
      let z = (j / N - 0.5) * WIDTH;
      // Irregular coastline instead of a perfect disc.
      const angle = Math.atan2(z, x);
      const rim = WIDTH * 0.5 * (0.88 + 0.12 * noise(Math.cos(angle) * 2 + 7, Math.sin(angle) * 2 + 7, 3));
      let r = Math.hypot(x, z);
      if (r > rim) {
        x *= rim / r;
        z *= rim / r;
        r = rim;
      }
      const t = r / rim;
      const edge = smoothstep(1, 0.8, t);
      const h = sample(x / WIDTH + 0.5, z / WIDTH + 0.5);
      raw[k] = h;
      const detail = (noise(x * 3 + 20, z * 3 + 20) - 0.5) * 0.06;
      const top = (h * RELIEF + detail) * edge + 0.05;
      pos.set([x, top, z], k * 3);
      // Underneath: a jagged block of rock, deepest under the summit.
      const depth = Math.pow(1 - t, 0.7) * (2.4 + noise(x * 0.9, z * 0.9) * 2.2) + (noise(x * 4, z * 4) - 0.5) * 0.25 * (1 - t);
      pos.set([x, -depth * edge + (1 - edge) * 0.05, z], (verts + k) * 3);
    }

  const index: number[] = [];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i;
      index.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2);
      const b = verts + a;
      index.push(b, b + 1, b + N + 1, b + 1, b + N + 2, b + N + 1);
    }

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();

  const normals = g.attributes.normal;
  const colors = new Float32Array(verts * 2 * 3);
  const rockDark = new Color('#3b3634');
  const rock = new Color('#6e655c');
  const scree = new Color('#8f877f');
  const snow = new Color('#f3f6fb');
  const shadowSnow = new Color('#c9d6ea');
  const under = new Color('#4a423c');
  const underDeep = new Color('#2a2523');
  const c = new Color();
  for (let k = 0; k < verts; k++) {
    const ny = normals.getY(k);
    const h = raw[k];
    const x = pos[k * 3], z = pos[k * 3 + 2];
    const n = noise(x * 6 + 3, z * 6 + 3);
    // Snow needs height and a slope gentle enough to hold it.
    const flat = smoothstep(0.55, 0.85, ny + (n - 0.5) * 0.25);
    const high = smoothstep(0.32, 0.55, h + (n - 0.5) * 0.08);
    const snowAmount = flat * high;
    c.copy(rockDark).lerp(rock, smoothstep(0.1, 0.5, h)).lerp(scree, smoothstep(0.75, 0.95, ny) * 0.6);
    c.lerp(rockDark, (1 - n) * 0.25);
    c.lerp(ny > 0.75 ? snow : shadowSnow, snowAmount);
    colors.set([c.r, c.g, c.b], k * 3);

    const uy = pos[(verts + k) * 3 + 1];
    c.copy(under).lerp(underDeep, smoothstep(0, -3, uy)).lerp(rockDark, noise(x * 5, z * 5) * 0.5);
    colors.set([c.r, c.g, c.b], (verts + k) * 3);
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

export function SummitIsland() {
  const [island, setIsland] = useState<BufferGeometry | null>(null);
  const group = useRef<Group>(null);
  const material = useMemo(() => new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}media/summit/everest-256.bin`)
      .then((r) => r.arrayBuffer())
      .then((buffer) => {
        if (!cancelled) setIsland(buildIsland(new Uint16Array(buffer)));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.03 + 0.6;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.4) * 0.12;
  });

  return (
    <group ref={group} rotation={[0.1, 0, 0]} scale={0.8}>
      {island && <mesh geometry={island} material={material} />}
    </group>
  );
}
