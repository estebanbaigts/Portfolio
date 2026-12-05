import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, Vector3, type Mesh } from 'three';
import { PUFFS, type PuffSpec } from '../config/clouds';
import type { QualitySettings } from '../lib/quality';
import { puffDensity } from './shaders/volume';
import { rig } from '../state/rig';
import { skyOpenness } from './Surroundings';
import { createVolumeMaterial, setVolumeBounds } from './volumeMaterial';

const unitBox = new BoxGeometry(1, 1, 1);

/** Draw distance for the puffs, in world units. */
const PUFF_RANGE = 90;

function Puff({ spec, quality }: { spec: PuffSpec; quality: QualitySettings }) {
  const mesh = useRef<Mesh>(null);
  const { material, center, size, home } = useMemo(() => {
    const radius = new Vector3(...spec.radius);
    const material = createVolumeMaterial({
      density: puffDensity,
      uniforms: {
        uCenter: { value: new Vector3(...spec.position) },
        uRadius: { value: radius },
        uSeed: { value: spec.seed * 0.137 },
        uPuff: { value: Math.min(radius.y * 0.9, 2.6) },
        uSoft: { value: 0.12 },
        uErode: { value: 0.85 },
        uDensity: { value: 1 },
        uNoiseScale: { value: 0.12 },
      },
      maxSteps: Math.round(quality.cloudSteps * 0.6),
      lightSteps: Math.max(2, quality.lightSteps - 1),
      step: 0.16,
      lightStep: 0.4,
      extinction: 2.6,
    });
    const size = radius.clone().multiplyScalar(2.3).addScalar(4);
    const home = new Vector3(...spec.position);
    return { material, center: home.clone(), size, home };
  }, [spec, quality]);

  useFrame(({ camera, clock }) => {
    if (!mesh.current) return;
    const dz = camera.position.z - home.z;
    // The sky around the name stays clear until the camera has passed it.
    // Inside a project's own world (the deep, a studio, a workshop) there is no sky for clouds.
    const open = skyOpenness(rig.cam.z);
    material.uniforms.uOpacity.value = open;
    const visible = camera.position.z < -2 && dz > -10 && dz < PUFF_RANGE && open > 0.01;
    mesh.current.visible = visible;
    if (!visible) return;
    center.copy(home);
    center.x += Math.sin(clock.elapsedTime * 0.05 + spec.seed) * 2 * Math.sign(spec.drift ?? 0) + (spec.drift ?? 0) * 10;
    material.uniforms.uCenter.value.copy(center);
    setVolumeBounds(material, center, size);
    mesh.current.position.copy(center);
  });

  return <mesh ref={mesh} geometry={unitBox} material={material} scale={size} frustumCulled={false} />;
}

/** All the free-floating clouds of the journey. */
export function CloudEnvironment({ quality }: { quality: QualitySettings }) {
  // Lighter tiers keep every other cloud.
  const puffs = useMemo(() => PUFFS.filter((_, i) => quality.puffs >= PUFFS.length || i % 2 === 0), [quality]);
  return (
    <>
      {puffs.map((spec) => (
        <Puff key={spec.seed} spec={spec} quality={quality} />
      ))}
    </>
  );
}
