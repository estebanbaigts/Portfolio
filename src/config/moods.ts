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
  orbital: 6,
  nexus: 7,
  yumi: 8,
  luxmeter: 9,
  poterne: 10,
  gallery: 11,
  stratosphere: 12,
  golden: 13,
} as const;
