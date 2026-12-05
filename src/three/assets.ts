import { ClampToEdgeWrapping, Data3DTexture, DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat, RepeatWrapping, RGFormat, UnsignedByteType } from 'three';
import { signedDistance } from '../lib/distanceField';
import { loadBubbleFont } from '../lib/fonts';

/** Bounds of one line of the name, in world units around the title centre. */
export interface LineBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface TitleField {
  texture: DataTexture;
  lines: [LineBounds, LineBounds];
  /** Size of the field in world units. */
  width: number;
  height: number;
  /** Distances are stored normalised by this range, in world units. */
  range: number;
}

export interface SceneAssets {
  noise: Data3DTexture;
  title: TitleField;
}

let cache: SceneAssets | null = null;
export const getAssets = () => {
  if (!cache) throw new Error('Scene assets requested before loading');
  return cache;
};

function generateNoise(size: number) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const worker = new Worker(new URL('../lib/cloudNoise.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<{ data: Uint8Array }>) => {
      resolve(event.data.data);
      worker.terminate();
    };
    worker.onerror = reject;
    worker.postMessage({ size });
  });
}

function noiseTexture(data: Uint8Array, size: number) {
  const texture = new Data3DTexture(data, size, size, size);
  texture.format = RGFormat;
  texture.type = UnsignedByteType;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Rasterises the two lines of the name, then converts the mask into a
 * signed distance field. Rows are flipped so +Y in the field is up.
 */
export async function createTitleField(lines: [string, string]): Promise<TitleField> {
  const family = await loadBubbleFont();

  const W = 1280;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  // Fit both lines in their own half of the canvas: the shader reads the
  // first name from the upper half and the last name from the lower half.
  ctx.font = `400 100px ${family}`;
  // A gap between the letters: each one inflates into its own cushion
  // instead of melting into its neighbours.
  const SPACING = 0.13;
  ctx.letterSpacing = `${SPACING * 100}px`;
  const boxes = lines.map((l) => ctx.measureText(l));
  const widest = Math.max(...boxes.map((m) => m.width));
  const tallest = Math.max(...boxes.map((m) => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  const size = Math.min((H * 0.42 * 100) / tallest, (W * 0.84 * 100) / widest);

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.font = `400 ${size}px ${family}`;
  ctx.letterSpacing = `${(SPACING * size).toFixed(1)}px`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // An editorial stagger: the first name leans left, the last name right.
  const halves: [number, number][] = [
    [0, H * 0.5],
    [H * 0.5, H],
  ];
  const width = 22;
  const height = 11;
  const toWorld = (x: number, y: number) => [(x / W - 0.5) * width, (0.5 - y / H) * height];
  const bounds = lines.map((text, i): LineBounds => {
    const m = ctx.measureText(text);
    const [top, bottom] = halves[i];
    const baseline = (top + bottom) / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    const x = W * (i === 0 ? 0.465 : 0.545);
    ctx.fillText(text, x, baseline);
    const [l, t] = toWorld(x - m.actualBoundingBoxLeft, baseline - m.actualBoundingBoxAscent);
    const [r, b] = toWorld(x + m.actualBoundingBoxRight, baseline + m.actualBoundingBoxDescent);
    return { left: l, right: r, top: t, bottom: b };
  }) as [LineBounds, LineBounds];

  const pixels = ctx.getImageData(0, 0, W, H).data;
  const mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) mask[(H - 1 - y) * W + x] = pixels[(y * W + x) * 4];
  }

  const range = 1.6;
  const pxPerUnit = W / width;
  const field = signedDistance(mask, W, H);
  for (let i = 0; i < field.length; i++) field[i] /= pxPerUnit;

  // Half floats keep the surface smooth: 8 bits would terrace the normals.
  const half = new Uint16Array(field.length);
  for (let i = 0; i < field.length; i++) half[i] = DataUtils.toHalfFloat(Math.max(-1, Math.min(1, field[i] / range)) * 0.5 + 0.5);
  const texture = new DataTexture(half, W, H, RedFormat, HalfFloatType);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return { texture, lines: bounds, width, height, range };
}

/** Loads everything the first scene needs, reporting real progress. */
export async function loadSceneAssets(noiseSize: number, onStep: (step: 'noise' | 'title') => void) {
  if (cache) return cache;
  const [noiseData, title] = await Promise.all([
    generateNoise(noiseSize).then((d) => (onStep('noise'), d)),
    createTitleField(['ESTEBAN', 'BAIGTS']).then((t) => (onStep('title'), t)),
  ]);
  cache = { noise: noiseTexture(noiseData, noiseSize), title };
  return cache;
}
