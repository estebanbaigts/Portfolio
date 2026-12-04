import { useEffect, useRef } from 'react';
import { useT, type Localized } from '../i18n';
import { scrollToElement } from '../scroll/smoothScroll';
import { useApp } from '../state/store';

const STEPS: { id: string; label: Localized }[] = [
  { id: 'intro', label: { fr: 'Le nom', en: 'The name' } },
  { id: 'about', label: { fr: 'À propos', en: 'About' } },
  { id: 'experiments', label: { fr: 'Expérimentations', en: 'Experiments' } },
  { id: 'products', label: { fr: 'Produits', en: 'Products' } },
  { id: 'webdesign', label: { fr: 'Web design', en: 'Web design' } },
  { id: 'expertise', label: { fr: 'Expertise', en: 'Expertise' } },
  { id: 'contact', label: { fr: 'Contact', en: 'Contact' } },
];

/**
 * The only way-finding: a thin altimeter on the left edge. The fill follows
 * the scroll every frame; each tick jumps to its chapter and is reachable
 * with the keyboard.
 */
export function ProgressRail() {
  const t = useT();
  const chapter = useApp((s) => s.chapter);
  const phase = useApp((s) => s.phase);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (fill.current) fill.current.style.transform = `scaleY(${p.toFixed(4)})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <nav className={`rail${phase === 'ready' ? ' is-ready' : ''}`} aria-label={t({ fr: 'Progression', en: 'Progress' })} data-opening="chrome">
      <span className="rail__track" aria-hidden>
        <span ref={fill} className="rail__fill" />
      </span>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.id} className={i === chapter ? 'is-current' : i < chapter ? 'is-past' : undefined}>
            <button
              type="button"
              aria-current={i === chapter ? 'step' : undefined}
              onClick={() => {
                const el = document.querySelector<HTMLElement>(`[data-chapter="${s.id}"]`);
                if (el) scrollToElement(el, { duration: 3 });
              }}
            >
              <span className="rail__index">{String(i + 1).padStart(2, '0')}</span>
              <span className="rail__label">{t(s.label)}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
