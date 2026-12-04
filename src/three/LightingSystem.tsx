import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { DirectionalLight, HemisphereLight } from 'three';
import { currentAtmosphere } from './AtmosphereSystem';

/**
 * Sun and sky light for the solid objects, following the atmosphere, plus a
 * studio environment built from light panels (no HDR to download) that gives
 * the metals and chrome something to reflect.
 */
export function LightingSystem() {
  const sun = useRef<DirectionalLight>(null);
  const sky = useRef<HemisphereLight>(null);

  useFrame(({ camera }) => {
    const a = currentAtmosphere;
    if (sun.current) {
      sun.current.color.copy(a.sun);
      sun.current.intensity = a.sunIntensity * 0.9;
      sun.current.position.copy(camera.position).addScaledVector(a.sunDir, 40);
      sun.current.target.position.copy(camera.position);
      sun.current.target.updateMatrixWorld();
    }
    if (sky.current) {
      sky.current.color.copy(a.ambientTop);
      sky.current.groundColor.copy(a.ambientBottom);
    }
  });

  return (
    <>
      <directionalLight ref={sun} />
      <hemisphereLight ref={sky} intensity={1.1} />
      <Environment resolution={128} frames={1} environmentIntensity={0.7}>
        <Lightformer form="rect" intensity={3} position={[0, 6, -4]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={2} position={[3, 4, 6]} scale={2} />
        <Lightformer form="rect" intensity={0.4} color="#9cc6f2" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  );
}
