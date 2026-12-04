import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { SRGBColorSpace, type Group } from 'three';
import { WEBDESIGN } from '../../content/site';

const RADIUS = 6.2;

/**
 * 05 — The opening of the Ilan Varo site, restaged: its prints hung on a
 * slowly turning ring in a dark room. Textures load only when the camera
 * comes near (the scene mounts lazily).
 */
export function GalleryRing() {
  const ring = useRef<Group>(null);
  const plates = WEBDESIGN.plates.filter((p) => p.media.ratio > 1);
  const textures = useTexture(plates.map((p) => `${import.meta.env.BASE_URL}${p.media.src}`));
  textures.forEach((t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
  });

  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.y = clock.elapsedTime * 0.05;
  });

  return (
    <group ref={ring} rotation={[0.04, 0, 0]} scale={0.8}>
      {textures.map((texture, i) => {
        const a = (i / textures.length) * Math.PI * 2;
        const w = 3.4;
        const h = w / plates[i].media.ratio;
        return (
          <group key={i} position={[Math.sin(a) * RADIUS, (i % 2 ? 0.5 : -0.4), Math.cos(a) * RADIUS]} rotation={[0, a, 0]}>
            <mesh position={[0, 0, -0.03]}>
              <planeGeometry args={[w + 0.16, h + 0.16]} />
              <meshStandardMaterial color="#ecebe6" roughness={0.9} />
            </mesh>
            <mesh>
              <planeGeometry args={[w, h]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
