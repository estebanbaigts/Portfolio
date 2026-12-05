/**
 * The liquid chrome shaders of Void (github.com/estebanbaigts/Void,
 * src/gl/shaders), copied as they are. Only the composite pass of the
 * original is folded into the end of the fragment shader.
 */
import noise from './noise.glsl?raw';
import common from './common.glsl?raw';
import env from './env.glsl?raw';
import blobVert from './blob.vert?raw';
import blobFrag from './blob.frag?raw';

const chunks: Record<string, string> = { noise, common, env };

/** Resolves Void's own `#include <name>` chunks, leaving three.js ones alone. */
function resolve(src: string, seen = new Set<string>()): string {
  return src.replace(/^[ \t]*#include\s+<(\w+)>/gm, (match, name: string) => {
    if (!(name in chunks)) return match;
    if (seen.has(name)) return '';
    seen.add(name);
    return resolve(chunks[name], seen);
  });
}

export const voidBlobVertex = resolve(blobVert);
export const voidBlobFragment = resolve(blobFrag);
