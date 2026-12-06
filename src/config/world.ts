/**
 * Where everything sits in the world. The journey runs along -Z: each scene
 * gets its own stretch of sky, far enough from the next one for the fog to
 * hide it. Kept free of three.js so the scroll timelines can read it.
 */
export interface Point {
  x: number;
  y: number;
  z: number;
}

export const WORLD = {
  about: { x: 0, y: -0.5, z: -50 },
  // OCEAN, the reference piece, opens the experiments.
  ocean: { x: 0, y: -0.5, z: -100 },
  summit: { x: 0, y: -1.2, z: -140 },
  void: { x: 0, y: 0, z: -180 },
  automata: { x: 0, y: 0, z: -220 },
  yumi: { x: 0, y: 0, z: -270 },
  luxmeter: { x: 0, y: 0, z: -310 },
  poterne: { x: 0, y: -0.5, z: -350 },
  gallery: { x: 0, y: 0, z: -400 },
  expertise: { x: 0, y: 2, z: -450 },
  contact: { x: 0, y: 6, z: -500 },
} satisfies Record<string, Point>;

export type Place = keyof typeof WORLD;

/** Draw distance of a scene's objects, measured along Z from the camera. */
export const SCENE_RANGE = 34;

export interface Station {
  cam: Point;
  look: Point;
  /** Sideways offset of the whole framing, applied on wide screens only. */
  frame: number;
  fov: number;
}

/**
 * A framing around a place. `side` says where the text sits: the camera
 * slides the other way so the object and the text share the screen.
 */
export function stationAt(place: Place, o: { distance?: number; height?: number; side?: 'left' | 'right' | 'none'; orbit?: number; fov?: number } = {}): Station {
  const p = WORLD[place];
  const distance = o.distance ?? 12;
  const orbit = o.orbit ?? 0;
  const side = o.side ?? 'left';
  return {
    cam: { x: p.x + Math.sin(orbit) * distance, y: p.y + (o.height ?? 1.2), z: p.z + Math.cos(orbit) * distance },
    look: { x: p.x, y: p.y, z: p.z },
    frame: side === 'none' ? 0 : (side === 'left' ? -1 : 1) * distance * 0.3,
    fov: o.fov ?? 38,
  };
}
