import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BackSide, Color, FogExp2, ShaderMaterial, Vector3, type Mesh } from 'three';
import { ResolvedAtmosphere, sampleAtmosphere } from '../lib/atmosphere';
import { MOOD } from '../config/moods';
import { rig } from '../state/rig';
import { skyFragment, skyVertex } from './shaders/sky';
import { sharedUniforms } from './uniforms';

/** The atmosphere of the current frame, read by the lighting system. */
export const currentAtmosphere = new ResolvedAtmosphere();

const opening = new ResolvedAtmosphere();
const scrolled = new ResolvedAtmosphere();

/**
 * Sky dome, fog and the shared cloud lighting. The scroll moves
 * rig.atmosphere through the palettes; the opening blends in from night.
 */
export function AtmosphereSystem({ timeScale = 1 }: { timeScale?: number }) {
  const scene = useThree((s) => s.scene);
  const sky = useRef<Mesh>(null);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: {
          uNoise: sharedUniforms.uNoise,
          uTime: sharedUniforms.uTime,
          uZenith: { value: new Color() },
          uHorizon: { value: new Color() },
          uGround: { value: new Color() },
          uSun: { value: new Color() },
          uSunDir: { value: new Vector3() },
          uSunIntensity: { value: 1 },
          uCirrus: { value: 0 },
        },
        side: BackSide,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  const fog = useMemo(() => new FogExp2('#9cc6f2', 0.005), []);
  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useFrame(({ camera }, delta) => {
    sampleAtmosphere(MOOD.night, opening);
    sampleAtmosphere(rig.atmosphere, scrolled);
    const a = currentAtmosphere;
    a.zenith.copy(opening.zenith);
    a.horizon.copy(opening.horizon);
    a.ground.copy(opening.ground);
    a.sun.copy(opening.sun);
    a.ambientTop.copy(opening.ambientTop);
    a.ambientBottom.copy(opening.ambientBottom);
    a.sunDir.copy(opening.sunDir);
    a.sunIntensity = opening.sunIntensity;
    a.fog = opening.fog;
    a.cirrus = opening.cirrus;
    a.lerp(scrolled, rig.intro);

    const u = material.uniforms;
    u.uZenith.value.copy(a.zenith);
    u.uHorizon.value.copy(a.horizon);
    u.uGround.value.copy(a.ground);
    u.uSun.value.copy(a.sun);
    u.uSunDir.value.copy(a.sunDir);
    u.uSunIntensity.value = a.sunIntensity;
    u.uCirrus.value = a.cirrus;

    sharedUniforms.uTime.value += Math.min(delta, 0.1) * timeScale;
    sharedUniforms.uSunDir.value.copy(a.sunDir);
    sharedUniforms.uSunColor.value.copy(a.sun).multiplyScalar(a.sunIntensity);
    sharedUniforms.uAmbTop.value.copy(a.ambientTop);
    sharedUniforms.uAmbBottom.value.copy(a.ambientBottom);
    sharedUniforms.uFogColor.value.copy(a.horizon);
    sharedUniforms.uFogDensity.value = a.fog;

    fog.color.copy(a.horizon);
    fog.density = a.fog;

    sky.current?.position.copy(camera.position);
  });

  return (
    <mesh ref={sky} scale={600} renderOrder={-1000} frustumCulled={false} material={material}>
      <sphereGeometry args={[1, 48, 24]} />
    </mesh>
  );
}
