import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { ACESFilmicToneMapping } from 'three';
import { useApp } from '../state/store';
import { AtmosphereSystem } from './AtmosphereSystem';
import { CameraController } from './CameraController';
import { CloudEnvironment } from './CloudEnvironment';
import { CloudPass } from './CloudPass';
import { CloudTypography } from './CloudTypography';
import { FpsMeter } from './FpsMeter';
import { InteractionManager } from './InteractionManager';
import { LightingSystem } from './LightingSystem';
import { ProjectShowcase } from './ProjectShowcase';
import { SeaOfClouds } from './SeaOfClouds';
import { Surroundings } from './Surroundings';
import { getAssets } from './assets';
import { precompile } from './precompile';
import { sharedUniforms } from './uniforms';

/**
 * Compiles every shader up front, the hidden worlds included, then reports
 * ready once they are compiled and frames are flowing.
 */
function WarmUp() {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const compiled = useRef(false);
  const markLoaded = useApp((s) => s.markLoaded);
  const setPhase = useApp((s) => s.setPhase);

  useEffect(() => {
    precompile(gl, scene, camera).then(() => {
      compiled.current = true;
    });
  }, [gl, scene, camera]);

  useFrame(() => {
    if (!compiled.current) return;
    frames.current += 1;
    if (frames.current === 3) {
      markLoaded('shaders');
      setPhase('opening');
    }
  });
  return null;
}

const showFps = new URLSearchParams(location.search).has('fps');

export function Experience() {
  const quality = useApp((s) => s.quality);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, quality.maxDpr));

  sharedUniforms.uNoise.value = getAssets().noise;

  return (
    <Canvas
      className="webgl"
      dpr={dpr}
      gl={{ antialias: quality.tier !== 'low', powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 38, near: 0.1, far: 1500, position: [-3, -4.8, 55] }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(quality.minDpr, d * 0.8))}
        onIncline={() => setDpr((d) => Math.min(quality.maxDpr, window.devicePixelRatio, d * 1.15))}
      />
      <AtmosphereSystem timeScale={reducedMotion ? 0.25 : 1} />
      <LightingSystem />
      <CameraController parallax={reducedMotion ? 0 : 1} />
      <InteractionManager enabled={!reducedMotion} />
      <CloudTypography quality={quality} />
      <Surroundings />
      <ProjectShowcase />
      <CloudPass scale={quality.cloudScale}>
        <CloudEnvironment quality={quality} />
      </CloudPass>
      <SeaOfClouds />
      <WarmUp />
      {showFps && <FpsMeter />}
    </Canvas>
  );
}
