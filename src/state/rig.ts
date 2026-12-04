/**
 * Mutable animation targets. GSAP timelines write here, the render loop reads
 * here every frame and eases toward the values. No React state is involved,
 * so scrolling never triggers a re-render.
 */
export const rig = {
  /** Camera station driven by the scroll. */
  cam: { x: -3, y: -3.6, z: 25 },
  look: { x: 0, y: 0.5, z: 0 },
  fov: 38,
  roll: 0,
  /** Sideways shift of camera and target together, so text and object share the screen (wide screens). */
  frame: 0,

  /** Fractional index in ATMOSPHERES. */
  atmosphere: 1,

  /** 0 → 1 while the opening sequence plays (time based, not scroll based). */
  intro: 0,

  title: {
    /** Scales the depth of the bubble letters. */
    inflate: 1,
    /** The two lines slide apart (world units) so the camera can pass between them. */
    spreadX: 0,
    spreadY: 0,
    opacity: 1,
  },

  /** Sea of clouds under the contact scene. */
  sea: 0,

  /** Index of the project in focus inside the showcase, fractional while travelling. */
  focus: 0,

  /** Pointer in normalised device coordinates, smoothed by the interaction manager. */
  pointer: { x: 0, y: 0 },
};

export type Rig = typeof rig;
