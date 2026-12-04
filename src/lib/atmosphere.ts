import { Color, MathUtils, Vector3 } from 'three';

/**
 * One mood of the sky. The scroll moves a single index through this list,
 * so every chapter and every project gets its own light.
 */
export interface Atmosphere {
  name: string;
  zenith: string;
  horizon: string;
  ground: string;
  sun: string;
  sunIntensity: number;
  /** Degrees above the horizon. */
  sunElevation: number;
  /** Degrees, 0 = straight ahead (-Z). */
  sunAzimuth: number;
  /** Light bouncing on the top and the belly of the clouds. */
  ambientTop: string;
  ambientBottom: string;
  fog: number;
  cirrus: number;
}

export const ATMOSPHERES: Atmosphere[] = [
  { name: 'night', zenith: '#030a1c', horizon: '#0d2550', ground: '#020713', sun: '#9fb8ff', sunIntensity: 0.6, sunElevation: 32, sunAzimuth: -120, ambientTop: '#1b3466', ambientBottom: '#081530', fog: 0.012, cirrus: 0.1 },
  { name: 'sky', zenith: '#1f5fcc', horizon: '#9cc6f2', ground: '#5d8fd0', sun: '#fff1dc', sunIntensity: 3.4, sunElevation: 30, sunAzimuth: -120, ambientTop: '#a3c4ec', ambientBottom: '#3f6296', fog: 0.0045, cirrus: 0.55 },
  { name: 'calm', zenith: '#3f7bd6', horizon: '#dbe8f6', ground: '#9bbbe2', sun: '#fff1df', sunIntensity: 3, sunElevation: 36, sunAzimuth: -100, ambientTop: '#d7e6f7', ambientBottom: '#7f9cc4', fog: 0.006, cirrus: 0.35 },
  { name: 'summit', zenith: '#335fa8', horizon: '#f1d2c0', ground: '#a7a6be', sun: '#ffd9b8', sunIntensity: 3, sunElevation: 12, sunAzimuth: 50, ambientTop: '#e8d6dc', ambientBottom: '#7a7fa3', fog: 0.007, cirrus: 0.4 },
  { name: 'automata', zenith: '#1d1512', horizon: '#b4652f', ground: '#2a1a12', sun: '#ffb070', sunIntensity: 2.6, sunElevation: 8, sunAzimuth: -55, ambientTop: '#8a5a3c', ambientBottom: '#2b1a12', fog: 0.012, cirrus: 0.15 },
  { name: 'void', zenith: '#020203', horizon: '#121216', ground: '#020203', sun: '#d9dcff', sunIntensity: 1.2, sunElevation: 30, sunAzimuth: 40, ambientTop: '#2a2a33', ambientBottom: '#09090c', fog: 0.02, cirrus: 0 },
  { name: 'orbital', zenith: '#0e0f12', horizon: '#41444c', ground: '#0b0c0e', sun: '#f4efe8', sunIntensity: 1.8, sunElevation: 35, sunAzimuth: -40, ambientTop: '#565a64', ambientBottom: '#16171b', fog: 0.014, cirrus: 0 },
  { name: 'nexus', zenith: '#010316', horizon: '#1a29a3', ground: '#01020c', sun: '#8aa2ff', sunIntensity: 1.4, sunElevation: 20, sunAzimuth: 20, ambientTop: '#2b3aa6', ambientBottom: '#050833', fog: 0.012, cirrus: 0 },
  { name: 'yumi', zenith: '#0f0a26', horizon: '#5b49b8', ground: '#0a0718', sun: '#c9b8ff', sunIntensity: 1.6, sunElevation: 25, sunAzimuth: -20, ambientTop: '#5c4bb0', ambientBottom: '#1a1240', fog: 0.012, cirrus: 0.1 },
  { name: 'luxmeter', zenith: '#6f9fdc', horizon: '#fff0d6', ground: '#d9d3c4', sun: '#fff8ea', sunIntensity: 3.6, sunElevation: 55, sunAzimuth: 10, ambientTop: '#f2f0ea', ambientBottom: '#a7b4c8', fog: 0.006, cirrus: 0.25 },
  { name: 'poterne', zenith: '#050d22', horizon: '#243c6a', ground: '#040914', sun: '#ffc27a', sunIntensity: 1.5, sunElevation: 14, sunAzimuth: 30, ambientTop: '#2c4777', ambientBottom: '#0a1428', fog: 0.012, cirrus: 0.05 },
  { name: 'gallery', zenith: '#0b0c0e', horizon: '#26262a', ground: '#0b0c0e', sun: '#ecebe6', sunIntensity: 1.2, sunElevation: 40, sunAzimuth: 0, ambientTop: '#3a3a3e', ambientBottom: '#111114', fog: 0.016, cirrus: 0 },
  { name: 'stratosphere', zenith: '#020c2e', horizon: '#3a6fc0', ground: '#0f2a5c', sun: '#ffffff', sunIntensity: 2.6, sunElevation: 30, sunAzimuth: -10, ambientTop: '#6b93d6', ambientBottom: '#1a3570', fog: 0.005, cirrus: 0.2 },
  { name: 'golden', zenith: '#24427e', horizon: '#ffae6b', ground: '#d98a5a', sun: '#ffb86a', sunIntensity: 3.4, sunElevation: 5, sunAzimuth: 0, ambientTop: '#f0b59a', ambientBottom: '#6d5c8a', fog: 0.0035, cirrus: 0.6 },
];



/** An atmosphere resolved to linear colours and vectors, ready for uniforms. */
export class ResolvedAtmosphere {
  zenith = new Color();
  horizon = new Color();
  ground = new Color();
  sun = new Color();
  ambientTop = new Color();
  ambientBottom = new Color();
  sunDir = new Vector3(0, 1, 0);
  sunIntensity = 1;
  fog = 0.01;
  cirrus = 0;

  lerp(other: ResolvedAtmosphere, t: number) {
    this.zenith.lerp(other.zenith, t);
    this.horizon.lerp(other.horizon, t);
    this.ground.lerp(other.ground, t);
    this.sun.lerp(other.sun, t);
    this.ambientTop.lerp(other.ambientTop, t);
    this.ambientBottom.lerp(other.ambientBottom, t);
    this.sunDir.lerp(other.sunDir, t).normalize();
    this.sunIntensity = MathUtils.lerp(this.sunIntensity, other.sunIntensity, t);
    this.fog = MathUtils.lerp(this.fog, other.fog, t);
    this.cirrus = MathUtils.lerp(this.cirrus, other.cirrus, t);
    return this;
  }
}

function resolveInto(a: Atmosphere, out: ResolvedAtmosphere) {
  out.zenith.set(a.zenith);
  out.horizon.set(a.horizon);
  out.ground.set(a.ground);
  out.sun.set(a.sun);
  out.ambientTop.set(a.ambientTop);
  out.ambientBottom.set(a.ambientBottom);
  const el = MathUtils.degToRad(a.sunElevation);
  const az = MathUtils.degToRad(a.sunAzimuth);
  out.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  out.sunIntensity = a.sunIntensity;
  out.fog = a.fog;
  out.cirrus = a.cirrus;
  return out;
}

const RESOLVED = ATMOSPHERES.map((a) => resolveInto(a, new ResolvedAtmosphere()));
const scratch = new ResolvedAtmosphere();

/** Samples the palette list at a fractional index (e.g. 3.4 = 40 % from #3 to #4). */
export function sampleAtmosphere(index: number, out: ResolvedAtmosphere) {
  const i = MathUtils.clamp(index, 0, RESOLVED.length - 1);
  const a = Math.floor(i);
  const b = Math.min(a + 1, RESOLVED.length - 1);
  const t = i - a;
  copy(RESOLVED[a], out);
  if (t > 0) out.lerp(copy(RESOLVED[b], scratch), t);
  return out;
}

function copy(src: ResolvedAtmosphere, dst: ResolvedAtmosphere) {
  dst.zenith.copy(src.zenith);
  dst.horizon.copy(src.horizon);
  dst.ground.copy(src.ground);
  dst.sun.copy(src.sun);
  dst.ambientTop.copy(src.ambientTop);
  dst.ambientBottom.copy(src.ambientBottom);
  dst.sunDir.copy(src.sunDir);
  dst.sunIntensity = src.sunIntensity;
  dst.fog = src.fog;
  dst.cirrus = src.cirrus;
  return dst;
}
