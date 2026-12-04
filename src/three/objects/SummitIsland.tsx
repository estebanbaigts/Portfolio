import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, BufferAttribute, Color, ConeGeometry, MeshStandardMaterial, PlaneGeometry, type BufferGeometry, type Group } from 'three';
import { seeded, smoothstep } from '../../lib/math';

const SIZE = 256;
const WIDTH = 9;
/** Vertical exaggeration of the 4 452 m of relief in the tile. */
const RELIEF = 2.6;
const SEGMENTS = 159;

/**
 * Everest as a floating island: the real elevation tile exported from Summit
 * (AWS Terrain Tiles), cut into a disc, with snow on the heights and a rock
 * keel underneath.
 */
function buildTerrain(heights: Uint16Array) {
  const g = new PlaneGeometry(WIDTH, WIDTH, SEGMENTS, SEGMENTS);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const rock = new Color('#5f5a66');
  const scree = new Color('#8d8794');
  const snow = new Color('#f6f8fc');
  const c = new Color();

  const sample = (u: number, v: number) => {
    const x = Math.min(SIZE - 1, Math.max(0, u * (SIZE - 1)));
    const y = Math.min(SIZE - 1, Math.max(0, v * (SIZE - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, SIZE - 1), y1 = Math.min(y0 + 1, SIZE - 1);
    const fx = x - x0, fy = y - y0;
    const h = (i: number, j: number) => heights[j * SIZE + i] / 65535;
    return (h(x0, y0) * (1 - fx) + h(x1, y0) * fx) * (1 - fy) + (h(x0, y1) * (1 - fx) + h(x1, y1) * fx) * fy;
  };

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), z = pos.getZ(i);
    let r = Math.hypot(x, z) / (WIDTH / 2);
    if (r > 0.98) {
      // Corners fold onto the rim, so the island is a disc.
      x *= 0.98 / r;
      z *= 0.98 / r;
      r = 0.98;
      pos.setX(i, x);
      pos.setZ(i, z);
    }
    const edge = smoothstep(0.98, 0.7, r);
    const h = sample(x / WIDTH + 0.5, z / WIDTH + 0.5);
    const y = (h * RELIEF + 0.15) * edge - (1 - edge) * 0.4;
    pos.setY(i, y);
    const snowLine = smoothstep(0.5, 0.68, h + (Math.sin(x * 9) * Math.cos(z * 7)) * 0.03);
    c.copy(rock).lerp(scree, smoothstep(0.2, 0.45, h)).lerp(snow, snowLine);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

function buildKeel() {
  const g = new ConeGeometry(WIDTH * 0.47, 4.2, 48, 8, true);
  g.rotateX(Math.PI);
  g.translate(0, -2.05, 0);
  const pos = g.attributes.position;
  const rand = seeded(7);
  const bumps = Array.from({ length: 12 }, () => rand());
  for (let i = 0; i < pos.count; i++) {
    const a = (Math.atan2(pos.getZ(i), pos.getX(i)) / (Math.PI * 2) + 1) * 12;
    const j = Math.floor(a) % 12, f = a - Math.floor(a);
    const k = 1 + ((bumps[j] * (1 - f) + bumps[(j + 1) % 12] * f) - 0.5) * 0.25;
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

export function SummitIsland() {
  const [terrain, setTerrain] = useState<BufferGeometry | null>(null);
  const group = useRef<Group>(null);
  const materials = useMemo(
    () => ({
      terrain: new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: false }),
      keel: new MeshStandardMaterial({ color: '#4a4552', roughness: 1, flatShading: true, side: DoubleSide }),
    }),
    [],
  );
  const keel = useMemo(buildKeel, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}media/summit/everest-256.bin`)
      .then((r) => r.arrayBuffer())
      .then((buffer) => {
        if (!cancelled) setTerrain(buildTerrain(new Uint16Array(buffer)));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.04 + 0.6;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.4) * 0.15;
  });

  return (
    <group ref={group} rotation={[0.12, 0, 0]} scale={0.72}>
      {terrain && <mesh geometry={terrain} material={materials.terrain} />}
      <mesh geometry={keel} material={materials.keel} />
    </group>
  );
}
