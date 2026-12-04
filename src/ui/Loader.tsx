import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useT } from '../i18n';
import { useApp } from '../state/store';

const STEPS = 4;

/**
 * Deep blue screen while the cloud volume, the letters and the shaders are
 * prepared. The counter follows real steps, then the screen dissolves into
 * the same blue as the opening sky.
 */
export function Loader() {
  const t = useT();
  const loaded = useApp((s) => s.loaded.length);
  const phase = useApp((s) => s.phase);
  const counter = useRef({ value: 0 });
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = phase === 'loading' ? (loaded / STEPS) * 100 : 100;
    const tween = gsap.to(counter.current, {
      value: target,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => setShown(Math.round(counter.current.value)),
    });
    return () => {
      tween.kill();
    };
  }, [loaded, phase]);

  useEffect(() => {
    if (phase === 'loading' || !root.current) return;
    const tween = gsap.to(root.current, { opacity: 0, duration: 1.4, delay: 0.3, ease: 'power2.inOut', onComplete: () => setGone(true) });
    return () => {
      tween.kill();
    };
  }, [phase]);

  if (gone) return null;

  return (
    <div className="loader" ref={root} role="status" aria-live="polite">
      <p className="loader__name">Esteban Baigts</p>
      <p className="loader__count" aria-hidden>
        {String(shown).padStart(3, '0')}
      </p>
      <p className="loader__label">{t({ fr: 'Formation des nuages', en: 'Forming the clouds' })}</p>
    </div>
  );
}
