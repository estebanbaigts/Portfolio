import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import {
  Color,
  CustomBlending,
  HalfFloatType,
  LinearFilter,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Mesh,
} from 'three';
import { precompile } from './precompile';

const quad = new PlaneGeometry(2, 2);

/**
 * All the raymarched clouds live in a scene of their own, rendered into a
 * small offscreen image (a fraction of the CSS resolution, whatever the
 * device pixel ratio), then laid over the sky behind every solid object.
 * Clouds are soft, so they lose nothing; the objects and the text keep the
 * full resolution, and the cost of the clouds no longer grows with the screen.
 *
 * The pass is linear and not tone mapped (three.js only tone maps the
 * screen), so tone mapping and colour space are applied here, as the volume
 * shader would have applied them drawing straight to the screen.
 */
export function CloudPass({ scale, children }: { scale: number; children: ReactNode }) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const overlay = useRef<Mesh>(null);

  const { scene, target, material } = useMemo(() => {
    const scene = new Scene();
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    const material = new ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uClouds;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(uClouds, vUv);
          if (c.a < 0.002) discard;
          gl_FragColor = vec4(c.rgb / c.a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * c.a, c.a);
        }
      `,
      uniforms: { uClouds: { value: target.texture } },
      depthTest: false,
      depthWrite: false,
      // Drawn with the opaque pass, right after the sky, so every object covers it.
      transparent: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    });
    return { scene, target, material };
  }, []);

  useEffect(() => () => target.dispose(), [target]);

  const camera = useThree((s) => s.camera);
  useEffect(() => {
    precompile(gl, scene, camera);
  }, [gl, scene, camera]);

  const tmp = useMemo(() => ({ clear: new Color(), size: new Vector2() }), []);

  useFrame(({ camera }) => {
    // Nothing to march: skip the pass entirely.
    let any = false;
    scene.traverseVisible((o) => {
      if ((o as Mesh).isMesh) any = true;
    });
    if (overlay.current) overlay.current.visible = any;
    if (!any) return;

    const w = Math.max(1, Math.round(size.width * scale));
    const h = Math.max(1, Math.round(size.height * scale));
    if (target.width !== w || target.height !== h) target.setSize(w, h);

    const previous = gl.getRenderTarget();
    gl.getClearColor(tmp.clear);
    const alpha = gl.getClearAlpha();
    gl.setRenderTarget(target);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, false, false);
    gl.render(scene, camera);
    gl.setRenderTarget(previous);
    gl.setClearColor(tmp.clear, alpha);
  });

  return (
    <>
      {createPortal(children, scene)}
      <mesh ref={overlay} geometry={quad} material={material} frustumCulled={false} renderOrder={-940} visible={false} />
    </>
  );
}
