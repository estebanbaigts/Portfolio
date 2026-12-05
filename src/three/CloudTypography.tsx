import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BackSide,
  BoxGeometry,
  Color,
  CustomBlending,
  Euler,
  Matrix3,
  Matrix4,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Mesh,
} from 'three';
import { smoothstep } from '../lib/math';
import type { QualitySettings } from '../lib/quality';
import { rig } from '../state/rig';
import { getAssets } from './assets';
import { bubbleFragment, bubbleVertex } from './shaders/bubble';
import { sharedUniforms } from './uniforms';
import { TitleAnchors } from './TitleAnchors';

export const TITLE_CENTER = new Vector3(0, 0, 0);

const THICKNESS = 0.95;

/** Resting three-quarter turn of the block of letters, in radians. */
const YAW = -0.26;
const PITCH = 0.08;

/** Current turn of the letters, shared with the annotations. */
export const titlePose = { yaw: YAW, pitch: PITCH };

/** Overshooting ease for the letters inflating, like a balloon filling up. */
const backOut = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

/**
 * ESTEBAN BAIGTS in soft 3D bubble letters: the distance field of the real
 * typeface, inflated and sphere-traced (see shaders/bubble.ts).
 */
export function CloudTypography({ quality }: { quality: QualitySettings }) {
  const { title } = getAssets();
  const mesh = useRef<Mesh>(null);

  const { material, geometry } = useMemo(() => {
    const material = new ShaderMaterial({
      vertexShader: bubbleVertex,
      fragmentShader: bubbleFragment,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uSunDir: sharedUniforms.uSunDir,
        uSunColor: sharedUniforms.uSunColor,
        uAmbTop: sharedUniforms.uAmbTop,
        uAmbBottom: sharedUniforms.uAmbBottom,
        uFogColor: sharedUniforms.uFogColor,
        uFogDensity: sharedUniforms.uFogDensity,
        uField: { value: title.texture },
        uCenter: { value: TITLE_CENTER.clone() },
        uFieldSize: { value: new Vector2(title.width, title.height) },
        uRange: { value: title.range },
        uThickness: { value: 0 },
        uInflate: { value: 0.5 },
        uBold: { value: 0.02 },
        uRim: { value: 0.32 },
        uRotation: { value: new Matrix3() },
        uSplit: { value: new Vector2() },
        uWobble: { value: 1 },
        uOpacity: { value: 1 },
        uBoxMin: { value: new Vector3() },
        uBoxMax: { value: new Vector3() },
        uMaxSteps: { value: quality.tier === 'low' ? 90 : 170 },
        uColor: { value: new Color('#fffaf2') },
        // Ink contour around each letter, off.
        uOutline: { value: 0 },
        uInk: { value: new Color('#0b0b10') },
      },
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    });
    // Large enough for the turn, the bobbing and the two lines pulling apart.
    const size = new Vector3(title.width + 12, title.height + 12, 2 * (THICKNESS + title.width * 0.5 * Math.sin(Math.abs(YAW) + 0.1) + 1.5));
    material.uniforms.uBoxMin.value.copy(TITLE_CENTER).addScaledVector(size, -0.5);
    material.uniforms.uBoxMax.value.copy(TITLE_CENTER).addScaledVector(size, 0.5);
    const geometry = new BoxGeometry(size.x, size.y, size.z);
    return { material, geometry };
  }, [title, quality]);

  const turn = useMemo(() => ({ euler: new Euler(), m4: new Matrix4() }), []);

  useFrame(() => {
    const u = material.uniforms;
    // The letters lean a little toward the pointer.
    titlePose.pitch = PITCH - rig.pointer.y * 0.05;
    titlePose.yaw = YAW + rig.pointer.x * 0.08;
    turn.euler.set(titlePose.pitch, titlePose.yaw, 0);
    turn.m4.makeRotationFromEuler(turn.euler).invert();
    u.uRotation.value.setFromMatrix4(turn.m4);

    const inflate = backOut(smoothstep(0.42, 0.95, rig.intro));
    u.uThickness.value = THICKNESS * inflate * rig.title.inflate;
    u.uBold.value = -0.3 + 0.32 * Math.min(inflate, 1);
    u.uSplit.value.set(rig.title.spreadX, rig.title.spreadY);
    u.uOpacity.value = rig.title.opacity * smoothstep(0.35, 0.5, rig.intro);
    if (mesh.current) mesh.current.visible = u.uOpacity.value > 0.001;
  });

  return (
    <>
      <mesh ref={mesh} geometry={geometry} material={material} position={TITLE_CENTER} renderOrder={2} />
      <TitleAnchors lines={title.lines} depth={THICKNESS * 0.9} />
    </>
  );
}
