import { useT } from '../../i18n';
import { registerAnchor } from '../../state/anchors';

/**
 * 01 — The name. The title is drawn in 3D; its words hang around the letters,
 * pinned to points of the title and projected every frame. The heading stays
 * in the document for screen readers, search engines and the no-WebGL view.
 */
export function IntroSection() {
  const t = useT();
  const scroll = t({ fr: 'Défiler pour explorer · Défiler pour explorer · ', en: 'Scroll to explore · Scroll to explore · ' });

  return (
    <section className="chapter chapter--intro" data-chapter="intro" aria-labelledby="intro-title">
      <div className="stage">
        <h1 id="intro-title" className="intro__title">
          <span>Esteban</span> <span>Baigts</span>
        </h1>

        <div className="intro__notes" data-scroll="signature">
          <p className="anchor anchor--role" ref={registerAnchor('role')}>
            <span className="anchor__body">
              <span data-opening="signature">
              {t({ fr: 'Creative technologist', en: 'Creative technologist' })}
              </span>
            </span>
          </p>
          <p className="anchor anchor--artist" ref={registerAnchor('artist')}>
            <span className="anchor__body">
              <span data-opening="signature">
              {t({ fr: '& Développeur IA', en: '& AI developer' })}
              </span>
            </span>
          </p>
          <p className="anchor anchor--statement" ref={registerAnchor('statement')}>
            <span className="anchor__body">
              <span data-opening="signature">
              {t({ fr: 'Je conçois et développe', en: 'I design and build' })}
              <br />
              {t({ fr: 'des expériences immersives,', en: 'immersive experiences,' })}
              <br />
              {t({ fr: 'des produits logiciels', en: 'software products' })}
              <br />
              <em>{t({ fr: 'et des systèmes intelligents.', en: 'and intelligent systems.' })}</em>
              </span>
            </span>
          </p>
        </div>

        <div className="anchor anchor--scroll" ref={registerAnchor('scroll')} data-scroll="hint">
          <div className="anchor__body">
          <div className="scroll-badge" data-opening="hint" aria-hidden>
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="scroll-ring" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text>
                <textPath href="#scroll-ring">{scroll.toUpperCase()}</textPath>
              </text>
            </svg>
            <span className="scroll-badge__arrow">↓</span>
          </div>
          </div>
          <span className="sr-only">{t({ fr: 'Faites défiler pour explorer', en: 'Scroll to explore' })}</span>
        </div>
      </div>
    </section>
  );
}
