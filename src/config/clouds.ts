/**
 * Hand-placed cumulus along the journey. Positions are in world units; the
 * camera travels toward -Z. Each puff is a small raymarched volume, and only
 * those near the camera are drawn.
 */
export interface PuffSpec {
  position: [number, number, number];
  radius: [number, number, number];
  seed: number;
  /** Lateral drift in units per second. */
  drift?: number;
}

// The sky around the name stays clear: the first clouds appear once the
// camera has passed the letters.
export const PUFFS: PuffSpec[] = [
  // About: a calm sky with a few large bodies.
  { position: [-16, -6, -48], radius: [9, 4, 5], seed: 7 },
  { position: [20, 3, -62], radius: [8, 3.5, 5], seed: 8 },
  { position: [-4, -12, -66], radius: [12, 4, 7], seed: 9 },

  // Between the projects.
  { position: [-18, 4, -100], radius: [7, 3, 4], seed: 10 },
  { position: [22, -6, -150], radius: [8, 3.5, 5], seed: 11 },
  { position: [-20, -7, -330], radius: [8, 3, 5], seed: 12 },

  // High altitude, before the sea of clouds.
  { position: [38, 10, -432], radius: [9, 3.5, 5], seed: 13 },
  { position: [-36, -4, -478], radius: [10, 4, 6], seed: 14 },
];
