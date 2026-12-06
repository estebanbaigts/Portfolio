import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshStandardMaterial, Vector3, type Group, type PerspectiveCamera } from 'three';
import { smoothstep } from '../../lib/math';
import { rig } from '../../state/rig';
import { yumiScreen } from '../../state/yumi';

const MODULES = 9;
/** Width of Yumi's drawing in world units. */
const WIDTH = 3.6;

/**
 * 04.1 — Yumi's scene. Yumi himself is the real character, drawn in the DOM
 * by his own renderer (ui/YumiLive); here the scene gives him his place in
 * the world and his modules orbit around him like the island in the notch.
 */
export function YumiCompanion() {
  const anchor = useRef<Group>(null);
  const halo = useRef<Group>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const tmp = useMemo(() => ({ p: new Vector3(), d: new Vector3() }), []);
  const module = useMemo(() => new MeshStandardMaterial({ color: '#b9a8ff', emissive: '#6a52e0', emissiveIntensity: 0.7, roughness: 0.3 }), []);

  useFrame(({ clock }) => {
    if (halo.current) halo.current.rotation.y = clock.elapsedTime * 0.25;
    if (!anchor.current) return;
    anchor.current.getWorldPosition(tmp.p);
    const distance = tmp.d.copy(tmp.p).sub(camera.position).length();
    // From the scroll station, not the camera: on a narrow screen the camera
    // pulls back and would stay outside his range at his own stop.
    const dz = rig.cam.z - tmp.p.z;
    tmp.p.project(camera);
    const inFront = tmp.p.z < 1;
    yumiScreen.x = (tmp.p.x * 0.5 + 0.5) * size.width;
    yumiScreen.y = (-tmp.p.y * 0.5 + 0.5) * size.height;
    const unit = size.height / (2 * Math.tan((camera.fov * Math.PI) / 360) * distance);
    yumiScreen.size = WIDTH * unit;
    yumiScreen.presence = inFront ? smoothstep(34, 22, dz) * smoothstep(2, 6, dz) : 0;
  });

  return (
    <group>
      <group ref={anchor} position={[0, 0.2, 0]} />
      <group ref={halo} rotation={[0.35, 0, 0.12]}>
        {Array.from({ length: MODULES }, (_, i) => {
          const a = (i / MODULES) * Math.PI * 2;
          return (
            <mesh key={i} material={module} position={[Math.cos(a) * 3.3, Math.sin(a * 2) * 0.15, Math.sin(a) * 3.3]}>
              <boxGeometry args={[0.32, 0.32, 0.32]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
