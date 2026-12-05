/**
 * Atmosphere indices by name, kept free of three.js so the scroll timelines
 * can import them from the main bundle. The order must match ATMOSPHERES in
 * lib/atmosphere.ts (checked by a test).
 */
export const MOOD = {
  night: 0,
  sky: 1,
  calm: 2,
  summit: 3,
  automata: 4,
  void: 5,
  ocean: 6,
  yumi: 7,
  luxmeter: 8,
  poterne: 9,
  gallery: 10,
  stratosphere: 11,
  golden: 12,
} as const;
