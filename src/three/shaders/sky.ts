/**
 * Sky dome: a gradient from horizon to zenith, a sun with its halo and a thin
 * layer of high cirrus painted from the same noise volume as the clouds.
 * Colours arrive in linear space and are not tone mapped, so each palette in
 * lib/atmosphere.ts shows exactly as authored.
 */

export const skyVertex = /* glsl */ `
varying vec3 vDirection;

void main() {
  vDirection = position;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position.z = gl_Position.w; // pinned to the far plane
}
`;

export const skyFragment = /* glsl */ `
uniform sampler3D uNoise;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGround;
uniform vec3 uSun;
uniform vec3 uSunDir;
uniform float uSunIntensity;
uniform float uCirrus;
uniform float uTime;

varying vec3 vDirection;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 dir = normalize(vDirection);
  float h = dir.y;

  vec3 color = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.5));
  color = mix(color, uGround, smoothstep(0.02, -0.35, h));

  float facing = max(dot(dir, uSunDir), 0.0);
  vec3 sunTint = uSun * min(uSunIntensity, 3.0) / 3.0;
  color += sunTint * (pow(facing, 5.0) * 0.2 + pow(facing, 64.0) * 0.35);
  color += sunTint * smoothstep(0.9993, 0.9997, facing) * 1.4;

  if (h > 0.0 && uCirrus > 0.001) {
    vec2 plane = dir.xz / (h + 0.12);
    float body = texture(uNoise, vec3(plane * 0.045 + vec2(uTime * 0.002, 0.0), 0.2)).r;
    float streak = texture(uNoise, vec3(plane * vec2(0.02, 0.11), 0.7)).g;
    float cover = smoothstep(0.66, 0.92, body) * (0.55 + 0.45 * streak) * smoothstep(0.0, 0.25, h);
    vec3 cloud = mix(uHorizon, vec3(1.0), 0.6) + sunTint * 0.12;
    color = mix(color, cloud, cover * uCirrus);
  }

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
  // Dither after encoding so the long gradients never band.
  gl_FragColor.rgb += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;
