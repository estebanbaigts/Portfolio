import { describe, expect, it } from 'vitest';
import { signedDistance } from './distanceField';

describe('signed distance field', () => {
  // A 9×9 mask with a 3×3 filled square in the middle.
  const size = 9;
  const mask = new Uint8Array(size * size);
  for (let y = 3; y <= 5; y++) for (let x = 3; x <= 5; x++) mask[y * size + x] = 255;
  const field = signedDistance(mask, size, size);
  const at = (x: number, y: number) => field[y * size + x];

  it('is negative inside and positive outside', () => {
    expect(at(4, 4)).toBeLessThan(0);
    expect(at(0, 0)).toBeGreaterThan(0);
  });

  it('measures euclidean distance to the shape', () => {
    expect(at(4, 0)).toBeCloseTo(3, 5);
    expect(at(0, 0)).toBeCloseTo(Math.hypot(3, 3), 5);
  });

});
