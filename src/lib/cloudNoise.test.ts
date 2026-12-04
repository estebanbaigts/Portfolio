import { describe, expect, it } from 'vitest';
import { generateCloudNoise, perlin, worley } from './cloudNoise';

describe('cloud noise', () => {
  it('perlin noise tiles with its period', () => {
    expect(perlin(0.3, 1.7, 2.2, 4)).toBeCloseTo(perlin(4.3, 1.7, 2.2, 4), 6);
    expect(perlin(0.3, 1.7, 2.2, 4)).toBeCloseTo(perlin(0.3, 5.7, 6.2, 4), 6);
  });

  it('worley noise tiles with its cell count', () => {
    expect(worley(0.25, 0.5, 0.75, 8)).toBeCloseTo(worley(8.25, 0.5, 0.75, 8), 6);
  });

  it('fills both channels with varied values', () => {
    const data = generateCloudNoise(8);
    expect(data.length).toBe(8 * 8 * 8 * 2);
    const shapes = new Set<number>();
    const details = new Set<number>();
    for (let i = 0; i < data.length; i += 2) {
      shapes.add(data[i]);
      details.add(data[i + 1]);
    }
    expect(shapes.size).toBeGreaterThan(20);
    expect(details.size).toBeGreaterThan(20);
  });
});
