export type QualityTier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: QualityTier;
  maxDpr: number;
  minDpr: number;
  /** Max primary raymarch steps for the cloud volumes. */
  cloudSteps: number;
  /** Shadow samples toward the sun. */
  lightSteps: number;
  /** Base step length in world units for the title volume. */
  titleStep: number;
  noiseSize: number;
  particles: number;
  puffs: number;
  /** Resolution of the cloud pass, as a fraction of the CSS size of the screen. */
  cloudScale: number;
  /** Max sphere-tracing steps for the name. */
  titleSteps: number;
}

const SETTINGS: Record<QualityTier, QualitySettings> = {
  high: { tier: 'high', maxDpr: 1.75, minDpr: 1, cloudSteps: 80, lightSteps: 4, titleStep: 0.07, noiseSize: 64, particles: 2400, puffs: 14, cloudScale: 0.6, titleSteps: 170 },
  medium: { tier: 'medium', maxDpr: 1.25, minDpr: 0.75, cloudSteps: 56, lightSteps: 3, titleStep: 0.1, noiseSize: 64, particles: 1200, puffs: 10, cloudScale: 0.5, titleSteps: 170 },
  low: { tier: 'low', maxDpr: 1, minDpr: 0.6, cloudSteps: 32, lightSteps: 2, titleStep: 0.15, noiseSize: 48, particles: 500, puffs: 6, cloudScale: 0.4, titleSteps: 90 },
};

export function supportsWebGL2() {
  try {
    const canvas = document.createElement('canvas');
    return !!canvas.getContext('webgl2');
  } catch {
    return false;
  }
}

/** Picks a starting tier from the device; the frame governor adjusts from there. */
export function detectQuality(): QualitySettings {
  const forced = new URLSearchParams(location.search).get('q');
  if (forced === 'high' || forced === 'medium' || forced === 'low') return SETTINGS[forced];

  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 600;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;

  // Phones: light clouds, but a sharp image. Their screens have 2 to 3 pixels
  // per point; drawn at 1 or less, the name and the edges turn to blocks.
  // The clouds have their own resolution (cloudScale) and do not follow this.
  if (small) return { ...SETTINGS.low, maxDpr: 2, minDpr: 1.25, titleSteps: 150 };
  if (memory <= 3 || cores <= 4) return SETTINGS.low;
  if (coarse || memory <= 4 || window.innerWidth < 1100) return SETTINGS.medium;
  return SETTINGS.high;
}

export const prefersReducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduced');
