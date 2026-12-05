import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/** Frame rate readout, shown only with ?fps in the address. */
export function FpsMeter() {
  const el = useRef<HTMLDivElement | null>(null);
  const acc = useRef({ frames: 0, time: 0 });

  useEffect(() => {
    const div = document.createElement('div');
    div.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;font:12px/1 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.55);padding:6px 8px;border-radius:6px;pointer-events:none';
    document.body.appendChild(div);
    el.current = div;
    return () => div.remove();
  }, []);

  useFrame(({ gl }, delta) => {
    const a = acc.current;
    a.frames += 1;
    a.time += delta;
    if (a.time >= 0.5 && el.current) {
      el.current.textContent = `${Math.round(a.frames / a.time)} fps · dpr ${gl.getPixelRatio().toFixed(2)}`;
      a.frames = 0;
      a.time = 0;
    }
  });
  return null;
}
