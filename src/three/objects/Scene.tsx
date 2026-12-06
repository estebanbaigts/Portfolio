import { Suspense, useRef, useState, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { precompile } from '../precompile';
import type { Group } from 'three';
import { WORLD, SCENE_RANGE, type Place } from '../../config/world';
import { rig } from '../../state/rig';

/** Distance at which a scene is built (geometry, textures), well before it shows. */
const MOUNT_RANGE = 170;

/**
 * One stretch of the world. Its content is only created once the camera
 * gets close (lazy loading), and only drawn while it is within range.
 */
export function Scene({ place, children, ahead = 6 }: { place: Place; children: ReactNode; ahead?: number }) {
  const group = useRef<Group>(null);
  const [mounted, setMounted] = useState(false);
  const compiled = useRef(false);
  const p = WORLD[place];

  useFrame(({ camera, gl, scene }) => {
    const dz = camera.position.z - p.z;
    if (!mounted && dz < MOUNT_RANGE && dz > -MOUNT_RANGE) setMounted(true);
    // Once its content exists, compile it while it is still far ahead.
    if (mounted && !compiled.current && group.current) {
      let meshes = false;
      group.current.traverse((o) => {
        if ((o as { isMesh?: boolean; isPoints?: boolean }).isMesh || (o as { isPoints?: boolean }).isPoints) meshes = true;
      });
      if (meshes) {
        compiled.current = true;
        precompile(gl, group.current, camera, scene);
      }
    }
    // The far limit is read from the station, not the camera: on a tall
    // phone the camera pulls back well beyond it to fit the object in.
    if (group.current) group.current.visible = dz > -ahead && rig.cam.z - p.z < SCENE_RANGE;
  });

  return (
    <group ref={group} position={[p.x, p.y, p.z]} visible={false}>
      {mounted && <Suspense fallback={null}>{children}</Suspense>}
    </group>
  );
}
