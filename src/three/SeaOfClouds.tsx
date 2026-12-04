import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, Vector3, type Mesh } from 'three';
import { WORLD } from '../config/world';
import type { QualitySettings } from '../lib/quality';
import { rig } from '../state/rig';
import { layerDensity } from './shaders/volume';
import { createVolumeMaterial, setVolumeBounds } from './volumeMaterial';

/**
 * 07 — The sea of clouds under the last scene: one raymarched layer, wide
 * and flat, drawn only once the camera reaches the end of the journey.
 */
const box = new BoxGeometry(1, 1, 1);

export function SeaOfClouds({ quality }: { quality: QualitySettings }) {
  const mesh = useRef<Mesh>(null);
  const { material, center, size } = useMemo(() => {
    const center = new Vector3(0, WORLD.contact.y - 13, WORLD.contact.z - 60);
    const size = new Vector3(520, 9, 320);
    const material = createVolumeMaterial({
      density: layerDensity,
      uniforms: {
        uAxis: { value: new Vector3(0, 1, 0) },
        uCoverage: { value: 0.62 },
        uDensity: { value: 1.4 },
        uShapeScale: { value: 0.011 },
        uDetailScale: { value: 0.07 },
        uErode: { value: 0.45 },
        uEdgeFade: { value: 40 },
      },
      maxSteps: quality.cloudSteps,
      lightSteps: quality.lightSteps,
      step: 0.35,
      lightStep: 0.6,
      extinction: 1.6,
      emptyStep: 2,
    });
    setVolumeBounds(material, center, size);
    return { material, center, size };
  }, [quality]);

  useFrame(({ camera }) => {
    if (!mesh.current) return;
    material.uniforms.uOpacity.value = rig.sea;
    mesh.current.visible = rig.sea > 0.01 && camera.position.z < WORLD.contact.z + 160;
  });

  return (
    <mesh ref={mesh} geometry={box} material={material} position={center} scale={size} frustumCulled={false} renderOrder={-1} />
  );
}
