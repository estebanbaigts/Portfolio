import type { Camera, Object3D, Scene, WebGLRenderer } from 'three';

/**
 * Compiles the shaders of everything under `root`, hidden parts included, so
 * nothing has to compile on the frame it first appears. On phones a shader
 * compile can take long enough to show a world after its text has gone by.
 */
export function precompile(gl: WebGLRenderer, root: Object3D, camera: Camera, scene?: Scene) {
  const hidden: Object3D[] = [];
  root.traverse((o) => {
    if (!o.visible) {
      hidden.push(o);
      o.visible = true;
    }
  });
  let done: Promise<unknown> = Promise.resolve();
  try {
    // compileAsync queues every program now, then waits for them in the background.
    done = gl.compileAsync(root, camera, scene ?? null).catch(() => undefined);
  } catch {
    // A failed compile must never keep the site from opening.
  } finally {
    for (const o of hidden) o.visible = false;
  }
  return done;
}
