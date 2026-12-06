import { CONTACT } from '../../content/site';
import { useT } from '../../i18n';
import { scrollToY } from '../../scroll/smoothScroll';
import { ChapterMark } from '../parts/ChapterMark';

/** 07 — Above a sea of clouds, the last word. */
export function ContactSection() {
  const t = useT();
  const links = [
    { label: 'Email', href: CONTACT.email && `mailto:${CONTACT.email}`, value: CONTACT.email },
    { label: 'LinkedIn', href: CONTACT.linkedin, value: CONTACT.linkedin.replace(/^https?:\/\/(www\.)?/, '') },
    { label: 'GitHub', href: CONTACT.github, value: 'github.com/estebanbaigts' },
  ].filter((l) => l.href);

  return (
    <section className="chapter chapter--contact" data-chapter="contact" aria-labelledby="contact-title">
      <div className="contact" data-station="contact">
        <ChapterMark index="07" label={{ fr: 'Contact', en: 'Contact' }} />
        <h2 id="contact-title" className="contact__title">
          {t({ fr: ['Construisons', 'quelque chose', 'd’extraordinaire.'], en: ['Let’s build', 'something', 'extraordinary.'] }).map((line) => (
            <span key={line} className="contact__line" data-reveal>
              {line}
            </span>
          ))}
        </h2>
        <div className="contact__invite" data-reveal>
          <p>
            {t({
              fr: 'Une mission en développement créatif, en IA ou en développement logiciel, un site internet sur mesure, une collaboration avec une agence ou un studio : parlons de votre projet.',
              en: 'A creative development, AI or software engineering mission, a tailor-made website, a collaboration with an agency or a studio: let’s talk about your project.',
            })}
          </p>
          {CONTACT.email && (
            <a className="contact__write" href={`mailto:${CONTACT.email}`}>
              {t({ fr: 'Écrire un email', en: 'Send an email' })}
              <span className="link__arrow" aria-hidden>
                ↗
              </span>
            </a>
          )}
        </div>
        <div className="contact__sign" data-reveal>
          <p className="contact__name">
            Esteban Baigts
            <span>{t({ fr: 'Creative technologist & développeur IA, fondateur d’Elixyre.', en: 'Creative technologist & AI developer, founder of Elixyre.' })}</span>
          </p>
          <ul className="contact__links">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  <span className="contact__label">{l.label}</span>
                  <span>{l.value}</span>
                  <span className="link__arrow" aria-hidden>
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" className="contact__top" onClick={() => scrollToY(0, { duration: 4 })}>
            <span aria-hidden>↑</span> {t({ fr: 'Retour au début', en: 'Back to the start' })}
          </button>
        </div>
      </div>
      <footer className="colophon">
        <p>
          © 2026 Esteban Baigts · {t({ fr: 'Conçu et développé à la main', en: 'Designed and built by hand' })} · React, Three.js, GLSL, GSAP.
        </p>
        <p>
          <a href="https://github.com/estebanbaigts/Portfolio" target="_blank" rel="noreferrer">
            {t({ fr: 'Code de ce site', en: 'Code of this site' })} ↗
          </a>
        </p>
      </footer>
    </section>
  );
}
