import { Suspense, useRef, useState, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { WORLD, SCENE_RANGE, type Place } from '../../config/world';

/** Distance at which a scene is built (geometry, textures), well before it shows. */
const MOUNT_RANGE = 170;

/**
 * One stretch of the world. Its content is only created once the camera
 * gets close (lazy loading), and only drawn while it is within range.
 */
export function Scene({ place, children, ahead = 6 }: { place: Place; children: ReactNode; ahead?: number }) {
  const group = useRef<Group>(null);
  const [mounted, setMounted] = useState(false);
  const p = WORLD[place];

  useFrame(({ camera }) => {
    const dz = camera.position.z - p.z;
    if (!mounted && dz < MOUNT_RANGE && dz > -MOUNT_RANGE) setMounted(true);
    if (group.current) group.current.visible = dz > -ahead && dz < SCENE_RANGE;
  });

  return (
    <group ref={group} position={[p.x, p.y, p.z]} visible={false}>
      {mounted && <Suspense fallback={null}>{children}</Suspense>}
    </group>
  );
}
