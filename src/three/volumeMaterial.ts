import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, BackSide, ShaderMaterial, Vector3, type IUniform } from 'three';
import { volumeFragment, volumeVertex } from './shaders/volume';
import { sharedUniforms } from './uniforms';

export interface VolumeOptions {
  density: string;
  uniforms: Record<string, IUniform>;
  maxSteps: number;
  lightSteps: number;
  step: number;
  lightStep: number;
  extinction: number;
  emptyStep?: number;
}

/**
 * A raymarched volume material. Rendered from the back faces of a unit box,
 * blended with premultiplied alpha, never writing depth.
 */
export function createVolumeMaterial(o: VolumeOptions) {
  return new ShaderMaterial({
    vertexShader: volumeVertex,
    fragmentShader: volumeFragment(o.density),
    uniforms: {
      ...sharedUniforms,
      uBoxMin: { value: new Vector3() },
      uBoxMax: { value: new Vector3() },
      uStep: { value: o.step },
      uEmptyStep: { value: o.emptyStep ?? 1.5 },
      uMaxSteps: { value: o.maxSteps },
      uLightSteps: { value: o.lightSteps },
      uLightStep: { value: o.lightStep },
      uExtinction: { value: o.extinction },
      uOpacity: { value: 1 },
      ...o.uniforms,
    },
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    premultipliedAlpha: true,
  });
}

/** Writes a box (centre + size) into the material bounds. */
export function setVolumeBounds(material: ShaderMaterial, center: Vector3, size: Vector3) {
  material.uniforms.uBoxMin.value.copy(center).addScaledVector(size, -0.5);
  material.uniforms.uBoxMax.value.copy(center).addScaledVector(size, 0.5);
}
