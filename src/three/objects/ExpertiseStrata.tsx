import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector3, type Group } from 'three';
import { EXPERTISE } from '../../content/site';
import { seeded } from '../../lib/math';
import { rig } from '../../state/rig';

const PROJECT_RADIUS = 3.4;
const TOOL_RADIUS = 5.6;

const nodeVertex = /* glsl */ `
uniform float uTime;
attribute float aSize;
attribute vec3 aColor;
attribute float aSeed;
varying vec3 vColor;
varying float vPulse;
void main() {
  vColor = aColor;
  vPulse = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed) + aSeed * 30.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * (900.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

const nodeFragment = /* glsl */ `
varying vec3 vColor;
varying float vPulse;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.16, 0.08, d);
  float halo = exp(-d * d * 28.0) * 0.55;
  float a = (core + halo) * vPulse;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`;

const linkVertex = /* glsl */ `
attribute float aEnd;
varying float vEnd;
void main() {
  vEnd = aEnd;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const linkFragment = /* glsl */ `
uniform float uTime;
varying float vEnd;
void main() {
  // A spark runs along each thread, from the tool to the project.
  float spark = smoothstep(0.12, 0.0, abs(fract(uTime * 0.18) - vEnd));
  float a = 0.07 + spark * 0.35;
  gl_FragColor = vec4(vec3(0.75, 0.85, 1.0) * a, a);
}
`;

/** Evenly spread directions on a sphere (Fibonacci). */
function sphere(i: number, n: number) {
  const y = 1 - ((i + 0.5) / n) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
}

/**
 * The expertise as a constellation: every project and job is a bright star
 * at the core, every tool a smaller star around it, and a thread joins each
 * tool to the places where it was really used.
 */
export function ExpertiseStrata() {
  const root = useRef<Group>(null);

  const { nodes, links, time } = useMemo(() => {
    const time = { value: 0 };
    const rand = seeded(23);
    const tools = EXPERTISE.flatMap((g) => g.items).map((t) => ({ name: t.name, projects: t.projects.filter((p) => p !== 'CV') }));
    const places = [...new Set(tools.flatMap((t) => t.projects))];
    const at = new Map(places.map((p, i) => [p, sphere(i, places.length).multiplyScalar(PROJECT_RADIUS)]));

    const pos: number[] = [];
    const size: number[] = [];
    const color: number[] = [];
    const seed: number[] = [];
    const star = new Color('#ffffff');
    const pale = new Color('#bcd2ff');
    for (const p of at.values()) {
      pos.push(p.x, p.y, p.z);
      size.push(0.55);
      color.push(star.r, star.g, star.b);
      seed.push(rand());
    }

    const linkPos: number[] = [];
    const ends: number[] = [];
    tools.forEach((t, i) => {
      // A tool sits outside the places that use it, pulled toward them.
      const dir = new Vector3();
      for (const p of t.projects) dir.add(at.get(p)!);
      if (dir.lengthSq() < 1e-4) dir.copy(sphere(i, tools.length));
      dir.normalize().add(new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.7)).normalize();
      const q = dir.multiplyScalar(TOOL_RADIUS * (0.85 + rand() * 0.3));
      pos.push(q.x, q.y, q.z);
      size.push(0.26);
      color.push(pale.r, pale.g, pale.b);
      seed.push(rand());
      for (const p of t.projects) {
        const target = at.get(p)!;
        linkPos.push(q.x, q.y, q.z, target.x, target.y, target.z);
        ends.push(0, 1);
      }
    });

    const nodeGeometry = new BufferGeometry();
    nodeGeometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    nodeGeometry.setAttribute('aSize', new BufferAttribute(new Float32Array(size), 1));
    nodeGeometry.setAttribute('aColor', new BufferAttribute(new Float32Array(color), 3));
    nodeGeometry.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1));
    const nodeMaterial = new ShaderMaterial({
      vertexShader: nodeVertex,
      fragmentShader: nodeFragment,
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const linkGeometry = new BufferGeometry();
    linkGeometry.setAttribute('position', new BufferAttribute(new Float32Array(linkPos), 3));
    linkGeometry.setAttribute('aEnd', new BufferAttribute(new Float32Array(ends), 1));
    const linkMaterial = new ShaderMaterial({
      vertexShader: linkVertex,
      fragmentShader: linkFragment,
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    return { nodes: { geometry: nodeGeometry, material: nodeMaterial }, links: { geometry: linkGeometry, material: linkMaterial }, time };
  }, []);

  useFrame(({ clock }) => {
    time.value = clock.elapsedTime;
    if (!root.current) return;
    root.current.rotation.y = clock.elapsedTime * 0.05 + rig.pointer.x * 0.25;
    root.current.rotation.x = 0.15 - rig.pointer.y * 0.15;
  });

  return (
    <group ref={root}>
      <lineSegments geometry={links.geometry} material={links.material} />
      <points geometry={nodes.geometry} material={nodes.material} />
    </group>
  );
}
