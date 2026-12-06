import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { damp, smoothstep } from '../lib/math';
import { rig } from '../state/rig';

/** How far back the opening sequence starts, inside the cloud bank. */
const OPENING_DEPTH = 30;

/** Where a phone shows the object of a panelled station: 0.46 of the half-height above centre, so about 27 % down. */
const LIFT = 0.46;

/**
 * Eases the camera toward the station the scroll timelines put in `rig`.
 * Damping keeps it smooth whatever the scroll gesture; on narrow screens the
 * camera pulls back along its view axis so framings keep their width.
 */
export function CameraController({ parallax = 1 }: { parallax?: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);

  const v = useMemo(
    () => ({ pos: new Vector3(-3, -4.8, 25 + OPENING_DEPTH), look: new Vector3(), target: new Vector3(), lookTarget: new Vector3() }),
    [],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const aspect = size.width / size.height;
    const pullBack = aspect < 1.35 ? Math.pow(1.35 / aspect, 0.95) : 1;
    const opening = 1 - rig.intro;

    // On narrow screens the text flows over the scene, so objects stay centred.
    const frame = rig.frame * smoothstep(0.95, 1.3, aspect);
    v.lookTarget.set(rig.look.x + frame, rig.look.y, rig.look.z);
    v.target.set(rig.cam.x + frame, rig.cam.y, rig.cam.z).sub(v.lookTarget).multiplyScalar(pullBack).add(v.lookTarget);
    // On a phone the panel sits in the lower half: where a station has a
    // panel beside it (a side framing), aim lower so the object rises into
    // the upper half, its centre about a quarter down the screen.
    const narrow = 1 - smoothstep(0.95, 1.3, aspect);
    const panelled = smoothstep(0.5, 3, Math.abs(rig.frame));
    if (narrow * panelled > 0) {
      const reach = v.target.distanceTo(v.lookTarget);
      v.lookTarget.y -= reach * Math.tan((camera.fov * Math.PI) / 360) * LIFT * narrow * panelled;
    }
    v.target.x += rig.pointer.x * 0.7 * parallax;
    v.target.y += rig.pointer.y * 0.4 * parallax - opening * 1.2;
    v.target.z += opening * OPENING_DEPTH;

    // A little quicker on phones, where the world must keep up with its pinned panel.
    const k = 2.6 + 1.2 * narrow;
    v.pos.set(damp(v.pos.x, v.target.x, k, dt), damp(v.pos.y, v.target.y, k, dt), damp(v.pos.z, v.target.z, k, dt));
    v.look.set(damp(v.look.x, v.lookTarget.x, k, dt), damp(v.look.y, v.lookTarget.y, k, dt), damp(v.look.z, v.lookTarget.z, k, dt));

    camera.position.copy(v.pos);
    camera.lookAt(v.look);
    camera.rotateZ(rig.roll);

    const fov = damp(camera.fov, rig.fov, k, dt);
    if (Math.abs(fov - camera.fov) > 1e-3) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
