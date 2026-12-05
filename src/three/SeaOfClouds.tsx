import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector3, type Mesh } from 'three';
import { WORLD } from '../config/world';
import { rig } from '../state/rig';
import { sharedUniforms } from './uniforms';

const SIZE = 900;
const geometry = new PlaneGeometry(SIZE, SIZE, 1, 1).rotateX(-Math.PI / 2);

const vertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * The top of the cloud layer as a lit relief: billows from the cloud noise,
 * their normals from the same field, a soft wrap of sunlight, cool shade in
 * the hollows, silver rims against the sun and the haze toward the horizon.
 * One flat surface instead of a volume, so it costs almost nothing.
 */
const fragment = /* glsl */ `
uniform sampler3D uNoise;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbTop;
uniform vec3 uAmbBottom;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uOpacity;
uniform vec3 uCenter;
varying vec3 vWorld;

float billows(vec2 p) {
  vec2 drift = vec2(uTime * 0.6, uTime * 0.25);
  vec2 q = (p + drift) * 0.012;
  float h = texture(uNoise, vec3(q, 0.31)).r * 0.6;
  h += texture(uNoise, vec3(q * 2.3 + 0.17, 0.57)).r * 0.28;
  h += texture(uNoise, vec3(q * 5.9 + 0.43, 0.83)).g * 0.12;
  // Round the tops like cumulus heads rather than ridges.
  return pow(h, 1.6);
}

void main() {
  vec2 p = vWorld.xz;
  float dist = length(cameraPosition - vWorld);
  // Wider sampling far away: no shimmer toward the horizon.
  float e = 0.6 + dist * 0.01;
  float h = billows(p);
  float hx = billows(p + vec2(e, 0.0));
  float hz = billows(p + vec2(0.0, e));
  float relief = 9.0;
  vec3 n = normalize(vec3(-(hx - h) * relief / e, 1.0, -(hz - h) * relief / e));

  vec3 v = normalize(cameraPosition - vWorld);
  vec3 l = normalize(uSunDir);
  float wrap = clamp((dot(n, l) + 0.5) / 1.5, 0.0, 1.0);
  // Hollows sit in their own shadow; heads catch the light.
  float cavity = smoothstep(0.05, 0.55, h);
  vec3 ambient = mix(uAmbBottom, uAmbTop, 0.35 + 0.65 * cavity);
  vec3 color = uSunColor * wrap * mix(0.45, 1.0, cavity) * 0.55 + ambient * 0.85;
  // Silver lining: thin edges lit through when facing the sun.
  float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  float toward = pow(clamp(dot(-v, l) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  color += uSunColor * rim * (0.15 + 0.35 * toward) * 0.35;

  float fog = 1.0 - exp(-pow(uFogDensity * dist, 2.0));
  color = mix(color, uFogColor, fog);

  float edge = smoothstep(${(SIZE * 0.5).toFixed(1)}, ${(SIZE * 0.28).toFixed(1)}, length(p - uCenter.xz));
  float alpha = uOpacity * edge;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
}
`;

/** 07 — The sea of clouds under the last scene, at golden hour. */
export function SeaOfClouds() {
  const mesh = useRef<Mesh>(null);
  const center = useMemo(() => new Vector3(0, WORLD.contact.y - 9, WORLD.contact.z - 60), []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uNoise: sharedUniforms.uNoise,
          uTime: sharedUniforms.uTime,
          uSunDir: sharedUniforms.uSunDir,
          uSunColor: sharedUniforms.uSunColor,
          uAmbTop: sharedUniforms.uAmbTop,
          uAmbBottom: sharedUniforms.uAmbBottom,
          uFogColor: sharedUniforms.uFogColor,
          uFogDensity: sharedUniforms.uFogDensity,
          uOpacity: { value: 0 },
          uCenter: { value: center },
        },
        // Opaque pass, after the sky: every object and the clouds draw over it.
        transparent: false,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
      }),
    [center],
  );

  useFrame(({ camera }) => {
    if (!mesh.current) return;
    material.uniforms.uOpacity.value = rig.sea;
    mesh.current.visible = rig.sea > 0.01 && camera.position.z < WORLD.contact.z + 160;
  });

  return <mesh ref={mesh} geometry={geometry} material={material} position={center} renderOrder={-945} frustumCulled={false} />;
}
