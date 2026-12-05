import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { useT } from '../i18n';
import { yumiScreen } from '../state/yumi';
import { useApp } from '../state/store';
import { LiveYumi } from '../vendor/yumi/engine';
import { YumiFigure } from '../vendor/yumi/Yumi';

/**
 * The real Yumi, drawn by the engine and renderer of his film (vendor/yumi),
 * as on his own site: he wakes up when the camera reaches him, breathes,
 * blinks, follows the pointer and bounces when touched. He stands where his
 * scene is in the 3D world.
 */
export function YumiLive() {
  const t = useT();
  const button = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const reduced = useApp((s) => s.reducedMotion);

  useEffect(() => {
    const el = stage.current;
    const host = button.current;
    if (!el || !host) return;
    const root = createRoot(el);
    const yumi = new LiveYumi(7);
    let clock = 0;
    let awake = false;
    let woken = false;
    let nextBlink = 3;
    const later: [number, () => void][] = [];
    let gaze: [number, number] | null = null;
    let lastMove = -10;

    yumi.command({ lit: false, mood: 'asleep' });

    const wake = () => {
      woken = true;
      if (reduced) {
        yumi.command({ lit: true, mood: 'happy', rim: 'calm' });
        awake = true;
        return;
      }
      const at = (dt: number, f: () => void) => later.push([clock + dt, f]);
      at(0.4, () => yumi.command({ mood: 'surprised', pose: 'pop' }));
      at(0.8, () => yumi.command({ gaze: [-1, 0] }));
      at(1.15, () => yumi.command({ gaze: [1, 0] }));
      at(1.6, () => yumi.command({ lit: true, mood: 'happy', rim: 'joy', pose: 'boing' }));
      at(2.4, () => yumi.command({ pose: 'wave' }));
      at(3.6, () => {
        yumi.command({ mood: 'neutral', rim: 'calm', gaze: null });
        awake = true;
      });
    };

    const onMove = (e: PointerEvent) => {
      if (!awake) return;
      const x = Math.max(-1, Math.min(1, (e.clientX - yumiScreen.x) / (window.innerWidth * 0.45)));
      const y = Math.max(-1, Math.min(1, (e.clientY - yumiScreen.y) / (window.innerHeight * 0.45)));
      if (!gaze || Math.abs(gaze[0] - x) + Math.abs(gaze[1] - y) > 0.03) {
        gaze = [x, y];
        yumi.command({ gaze });
      }
      lastMove = clock;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // Touch him: he bounces. Three times in a row and he gets dizzy, as in the app.
    let taps: number[] = [];
    const poke = () => {
      if (!awake) return;
      taps = [...taps.filter((tap) => clock - tap < 1.7), clock];
      if (taps.length >= 3) {
        taps = [];
        yumi.command({ mood: 'surprised', rim: 'joy', pose: 'shake' });
        later.push([clock + 1.4, () => yumi.command({ mood: 'neutral', rim: 'calm' })]);
      } else {
        yumi.command({ mood: 'annoyed', pose: 'boing' });
        later.push([clock + 0.8, () => yumi.command({ mood: 'neutral' })]);
      }
    };
    host.addEventListener('click', poke);

    let frame = 0;
    let last = performance.now();
    let shownSize = -1;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      const p = yumiScreen.presence;
      host.style.opacity = p.toFixed(3);
      host.style.visibility = p > 0.01 ? 'visible' : 'hidden';
      if (p <= 0.01) return;
      if (!woken && p > 0.6) wake();

      clock += dt;
      for (let i = later.length - 1; i >= 0; i--) {
        if (clock >= later[i][0]) {
          later[i][1]();
          later.splice(i, 1);
        }
      }
      if (awake && clock >= nextBlink) {
        yumi.command({ blink: true });
        nextBlink = clock + 3 + Math.random() * 3.5;
      }
      if (awake && gaze && clock - lastMove > 5) {
        gaze = null;
        yumi.command({ gaze: null });
      }
      if (!reduced || !awake) yumi.advance(dt);

      const size = Math.round(yumiScreen.size);
      host.style.transform = `translate3d(${yumiScreen.x - size / 2}px, ${yumiScreen.y - size * 0.42}px, 0)`;
      if (size !== shownSize) {
        host.style.width = `${size}px`;
        host.style.height = `${Math.round(size * 0.84)}px`;
        shownSize = size;
      }
      root.render(<YumiFigure frame={yumi.frame()} size={size} />);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      host.removeEventListener('click', poke);
      setTimeout(() => root.unmount());
    };
  }, [reduced]);

  return (
    <div className="yumi-layer" aria-hidden={false}>
      <button
        ref={button}
        type="button"
        className="yumi-live"
        tabIndex={-1}
        aria-label={t({
          fr: 'Yumi, un petit personnage noir aux grands yeux, entouré de lumière bleue, violette et rose. Touchez-le pour le faire rebondir.',
          en: 'Yumi, a small black character with big eyes, surrounded by blue, purple and pink light. Touch him to make him bounce.',
        })}
      >
        <span ref={stage} className="yumi-live__stage" />
      </button>
    </div>
  );
}
