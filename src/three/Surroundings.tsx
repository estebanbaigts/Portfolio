import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CustomBlending, NormalBlending, BackSide, BufferAttribute, BufferGeometry, Color, CylinderGeometry, PlaneGeometry, ShaderMaterial, Vector3, type Group, type Mesh } from 'three';
import { WORLD, type Place } from '../config/world';
import { seeded, smoothstep } from '../lib/math';
import {
  BACKDROP_HEIGHT,
  BACKDROP_RADIUS,
  backdropFragment,
  backdropVertex,
  floorFragment,
  floorVertex,
  motesFragment,
  motesVertex,
  type Surrounding,
} from './shaders/surroundings';
import { rig } from '../state/rig';
import { sharedUniforms } from './uniforms';

interface Motes {
  count: number;
  color: string;
  size: number;
  velocity: [number, number, number];
  box: [number, number, number];
  additive?: boolean;
}

interface Spec {
  floor?: { y: number; base: string; pool: string; reflect: number };
  motes?: Motes | Motes[];
  /** Lifts or lowers the painted cylinder. */
  y?: number;
}

const SPECS: Record<Surrounding, Spec> = {
  summit: { y: -6, motes: { count: 1100, color: '#ffffff', size: 1.4, velocity: [1.6, -1.2, 0.5], box: [60, 30, 50] } },
  automata: {
    motes: [
      { count: 400, color: '#ffb57a', size: 1.1, velocity: [0.1, 0.25, 0], box: [50, 26, 40], additive: true },
      // Sparks shooting up from the furnace.
      { count: 220, color: '#ffd28a', size: 0.8, velocity: [0.4, 3.2, 0.1], box: [40, 28, 34], additive: true },
    ],
  },
  void: {
    floor: { y: -4.5, base: 'vec3(0.006)', pool: 'vec3(0.09, 0.09, 0.11)', reflect: 0.55 },
    motes: { count: 360, color: '#dfe3ff', size: 0.7, velocity: [0.15, 0.08, 0], box: [44, 22, 36], additive: true },
  },
  ocean: {
    motes: [
      { count: 900, color: '#a8e4ff', size: 0.9, velocity: [0.05, -0.18, 0.02], box: [50, 30, 45] },
      // Bubbles rising to the surface.
      { count: 160, color: '#e6f8ff', size: 1.3, velocity: [0.05, 1.6, 0], box: [36, 30, 30], additive: true },
    ],
  },
  yumi: { motes: { count: 420, color: '#c9b4ff', size: 1.3, velocity: [0, 0.3, 0], box: [44, 26, 36], additive: true } },
  luxmeter: { motes: { count: 420, color: '#fff3d6', size: 1.1, velocity: [0.2, 0.08, 0], box: [44, 26, 36], additive: true } },
  poterne: { y: -10, motes: { count: 220, color: '#ffc27a', size: 1.4, velocity: [0.2, 0.12, 0.08], box: [44, 20, 36], additive: true } },
  gallery: {
    floor: { y: -5, base: 'vec3(0.018, 0.018, 0.02)', pool: 'vec3(0.1, 0.095, 0.085)', reflect: 0.25 },
    motes: { count: 300, color: '#fff1da', size: 0.7, velocity: [0.05, -0.04, 0], box: [44, 22, 36], additive: true },
  },
};

const presenceAt = (dz: number) => smoothstep(52, 26, dz) * smoothstep(-24, -6, dz);

const cylinder = new CylinderGeometry(BACKDROP_RADIUS, BACKDROP_RADIUS, BACKDROP_HEIGHT, 160, 1, true);
const floorPlane = new PlaneGeometry(BACKDROP_RADIUS * 2, BACKDROP_RADIUS * 2, 1, 1).rotateX(-Math.PI / 2);

function Surround({ kind }: { kind: Surrounding }) {
  const place = kind as Place;
  const p = WORLD[place];
  const spec = SPECS[kind];
  const group = useRef<Group>(null);
  const floorMesh = useRef<Mesh>(null);

  const parts = useMemo(() => {
    const presence = { value: 0 };
    const time = sharedUniforms.uTime;
    const common = { uTime: time, uPresence: presence, uFogColor: sharedUniforms.uFogColor, uSunColor: sharedUniforms.uSunColor };
    const backdrop = new ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment(kind),
      uniforms: common,
      side: BackSide,
      // Drawn with the opaque pass, behind the clouds and every object.
      transparent: false,
      blending: CustomBlending,
      depthWrite: false,
    });
    const camLocal = { value: new Vector3() };
    const floor = spec.floor
      ? new ShaderMaterial({
          vertexShader: floorVertex,
          fragmentShader: floorFragment(kind, spec.floor),
          uniforms: { ...common, uCamLocal: camLocal },
          transparent: false,
          blending: CustomBlending,
          depthWrite: false,
        })
      : null;

    const list = spec.motes ? (Array.isArray(spec.motes) ? spec.motes : [spec.motes]) : [];
    const motes = list.map((m, n) => {
      const rand = seeded(kind.length * 97 + n * 13);
      const pos = new Float32Array(m.count * 3);
      const seed = new Float32Array(m.count);
      for (let i = 0; i < m.count; i++) {
        pos.set([(rand() - 0.5) * m.box[0], (rand() - 0.5) * m.box[1], (rand() - 0.5) * m.box[2]], i * 3);
        seed[i] = rand();
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(pos, 3));
      geometry.setAttribute('aSeed', new BufferAttribute(seed, 1));
      const material = new ShaderMaterial({
        vertexShader: motesVertex,
        fragmentShader: motesFragment,
        uniforms: {
          uTime: time,
          uPresence: presence,
          uColor: { value: new Color(m.color) },
          uSize: { value: m.size * 6 },
          uVelocity: { value: new Vector3(...m.velocity) },
          uBox: { value: new Vector3(...m.box) },
        },
        transparent: true,
        depthWrite: false,
        blending: m.additive ? AdditiveBlending : NormalBlending,
      });
      return { geometry, material };
    });
    return { presence, backdrop, floor, camLocal, motes };
  }, [kind, spec]);

  useFrame(({ camera }) => {
    // From the scroll station, not the camera: on a narrow screen the camera
    // pulls back and would still be inside the previous world.
    const presence = presenceAt(rig.cam.z - p.z);
    const dz = camera.position.z - p.z;
    parts.presence.value = presence;
    if (group.current) group.current.visible = presence > 0.002;
    if (spec.floor) parts.camLocal.value.set(camera.position.x - p.x, camera.position.y - p.y - spec.floor.y, dz);
  });

  return (
    <group ref={group} position={[p.x, p.y, p.z]} visible={false}>
      <mesh geometry={cylinder} material={parts.backdrop} position-y={spec.y ?? 0} renderOrder={-950} frustumCulled={false} />
      {parts.floor && spec.floor && (
        <mesh ref={floorMesh} geometry={floorPlane} material={parts.floor} position-y={spec.floor.y} renderOrder={-949} frustumCulled={false} />
      )}
      {parts.motes.map((m, i) => (
        <points key={i} geometry={m.geometry} material={m.material} position-z={10} frustumCulled={false} />
      ))}
    </group>
  );
}

const KINDS: Surrounding[] = ['summit', 'automata', 'void', 'ocean', 'yumi', 'luxmeter', 'poterne', 'gallery'];

/** The world each project lives in, wrapped around it as the camera arrives. */
export function Surroundings() {
  return (
    <>
      {KINDS.map((k) => (
        <Surround key={k} kind={k} />
      ))}
    </>
  );
}

/** How much open sky each project's world leaves: clouds fade where there is none. */
export function skyOpenness(cameraZ: number) {
  let closed = 0;
  for (const k of KINDS) {
    if (k === 'summit') continue;
    closed = Math.max(closed, presenceAt(cameraZ - WORLD[k as Place].z) * (k === 'luxmeter' ? 0.5 : 1));
  }
  return 1 - closed;
}
