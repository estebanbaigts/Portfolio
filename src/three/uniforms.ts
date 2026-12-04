import { Color, Data3DTexture, Vector3 } from 'three';

/**
 * Uniforms shared by every cloud material and the sky. They hold the same
 * objects, so the atmosphere system updates them once per frame for all.
 */
export const sharedUniforms = {
  uNoise: { value: null as Data3DTexture | null },
  uTime: { value: 0 },
  uWind: { value: new Vector3(0.011, 0.0015, 0.004) },
  uSunDir: { value: new Vector3(0, 1, 0) },
  uSunColor: { value: new Color() },
  uAmbTop: { value: new Color() },
  uAmbBottom: { value: new Color() },
  uFogColor: { value: new Color() },
  uFogDensity: { value: 0.005 },
};
