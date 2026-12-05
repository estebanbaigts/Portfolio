/**
 * Where Yumi stands on screen, written every frame by the 3D scene (the
 * projection of his place in the world) and read by the DOM layer that
 * draws him.
 */
export const yumiScreen = {
  x: 0,
  y: 0,
  /** Width of his 100-unit box, in pixels. */
  size: 0,
  /** 0 → 1 as the camera reaches his scene. */
  presence: 0,
};
