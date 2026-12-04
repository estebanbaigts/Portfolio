import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { damp } from '../lib/math';
import { rig } from '../state/rig';

/**
 * Tracks the pointer over the whole page (the canvas sits behind the DOM, so
 * it never receives the events itself) and smooths it into rig.pointer.
 */
export function InteractionManager({ enabled = true }: { enabled?: boolean }) {
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      target.current.x = 0;
      target.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    rig.pointer.x = damp(rig.pointer.x, target.current.x, 3, dt);
    rig.pointer.y = damp(rig.pointer.y, target.current.y, 3, dt);
  });

  return null;
}
