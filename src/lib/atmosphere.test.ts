import { describe, expect, it } from 'vitest';
import { ATMOSPHERES, ResolvedAtmosphere, sampleAtmosphere } from './atmosphere';

describe('atmosphere palettes', () => {
  it('names are unique', () => {
    expect(new Set(ATMOSPHERES.map((a) => a.name)).size).toBe(ATMOSPHERES.length);
  });

  it('samples exact palettes at integer indices', () => {
    const out = sampleAtmosphere(5, new ResolvedAtmosphere());
    expect(out.fog).toBeCloseTo(0.02);
  });

  it('interpolates between neighbours', () => {
    const a = sampleAtmosphere(1, new ResolvedAtmosphere()).sunIntensity;
    const b = sampleAtmosphere(2, new ResolvedAtmosphere()).sunIntensity;
    expect(sampleAtmosphere(1.5, new ResolvedAtmosphere()).sunIntensity).toBeCloseTo((a + b) / 2);
  });

  it('clamps outside the list', () => {
    expect(sampleAtmosphere(99, new ResolvedAtmosphere()).cirrus).toBeCloseTo(ATMOSPHERES.at(-1)!.cirrus);
  });
});

import { MOOD } from '../config/moods';

describe('mood indices', () => {
  it('match the palette order', () => {
    for (const [name, index] of Object.entries(MOOD)) expect(ATMOSPHERES[index].name).toBe(name);
    expect(Object.keys(MOOD).length).toBe(ATMOSPHERES.length);
  });
});
