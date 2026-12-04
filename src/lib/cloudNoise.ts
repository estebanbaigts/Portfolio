/**
 * Tileable 3D noise for the clouds, packed in two channels:
 *  - R: Perlin-Worley, the billowy base shape;
 *  - G: Worley fBm, the high-frequency detail that erodes the edges.
 * Every octave uses an integer period so the volume wraps seamlessly.
 */

import { seeded } from './math';

const PERM_SIZE = 256;

function permutation(seed: number) {
  const random = seeded(seed);
  const p = Array.from({ length: PERM_SIZE }, (_, i) => i);
  for (let i = PERM_SIZE - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return Uint8Array.from([...p, ...p]);
}

const perm = permutation(7);
const hash = (x: number, y: number, z: number) => perm[perm[perm[x & 255] + (y & 255)] + (z & 255)];
const hashFloat = (x: number, y: number, z: number, salt: number) => perm[(hash(x, y, z) + salt) & 511] / 255;

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (v: number, period: number) => ((v % period) + period) % period;

function grad(h: number, x: number, y: number, z: number) {
  const u = (h & 15) < 8 ? x : y;
  const v = (h & 15) < 4 ? y : (h & 15) === 12 || (h & 15) === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

/** Periodic gradient noise in [-1, 1]. */
export function perlin(x: number, y: number, z: number, period: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const corner = (dx: number, dy: number, dz: number) =>
    grad(
      hash(wrap(xi + dx, period), wrap(yi + dy, period), wrap(zi + dz, period)),
      xf - dx,
      yf - dy,
      zf - dz,
    );
  const u = fade(xf);
  const v = fade(yf);
  const w = fade(zf);
  return mix(
    mix(mix(corner(0, 0, 0), corner(1, 0, 0), u), mix(corner(0, 1, 0), corner(1, 1, 0), u), v),
    mix(mix(corner(0, 0, 1), corner(1, 0, 1), u), mix(corner(0, 1, 1), corner(1, 1, 1), u), v),
    w,
  );
}

/** Periodic cellular noise, inverted so cells read as puffs: 1 at a feature point. */
export function worley(x: number, y: number, z: number, cells: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  let best = 9;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = xi + dx;
        const cy = yi + dy;
        const cz = zi + dz;
        const wx = wrap(cx, cells);
        const wy = wrap(cy, cells);
        const wz = wrap(cz, cells);
        const fx = cx + hashFloat(wx, wy, wz, 11) - x;
        const fy = cy + hashFloat(wx, wy, wz, 37) - y;
        const fz = cz + hashFloat(wx, wy, wz, 73) - z;
        const d = fx * fx + fy * fy + fz * fz;
        if (d < best) best = d;
      }
    }
  }
  return 1 - Math.min(1, Math.sqrt(best));
}

const remap = (v: number, a: number, b: number, c: number, d: number) => c + ((v - a) * (d - c)) / (b - a);

/** Generates the packed RG volume (size³ texels, 2 bytes each). */
export function generateCloudNoise(size = 64) {
  const data = new Uint8Array(size * size * size * 2);
  let i = 0;
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        const w = z / size;

        let p = 0;
        let amp = 1;
        let norm = 0;
        for (let o = 0; o < 4; o++) {
          const f = 4 << o;
          p += perlin(u * f, v * f, w * f, f) * amp;
          norm += amp;
          amp *= 0.5;
        }
        p = p / norm * 0.5 + 0.5;

        const w1 = worley(u * 4, v * 4, w * 4, 4);
        const w2 = worley(u * 8, v * 8, w * 8, 8);
        const w3 = worley(u * 16, v * 16, w * 16, 16);
        const base = w1 * 0.625 + w2 * 0.25 + w3 * 0.125;
        const shape = Math.min(1, Math.max(0, remap(p, base - 1, 1, 0, 1)));

        const d1 = worley(u * 8, v * 8, w * 8, 8);
        const d2 = worley(u * 16, v * 16, w * 16, 16);
        const d3 = worley(u * 32, v * 32, w * 32, 32);
        const detail = d1 * 0.625 + d2 * 0.25 + d3 * 0.125;

        data[i++] = Math.round(shape * 255);
        data[i++] = Math.round(detail * 255);
      }
    }
  }
  return data;
}
