import { ABOUT } from '../../content/site';
import { useT } from '../../i18n';
import { ChapterMark } from '../parts/ChapterMark';

/** 02 — Who. A calm sky, a floating architecture, the profile and its fields. */
export function AboutSection() {
  const t = useT();
  return (
    <section className="chapter chapter--about" data-chapter="about" aria-labelledby="about-title">
      <div className="about__intro" data-station="about">
        <ChapterMark index="02" label={{ fr: 'À propos', en: 'About' }} />
        <h2 id="about-title" className="about__name" data-reveal>
          Esteban Baigts<span aria-hidden>.</span>
        </h2>
        <p className="about__lead" data-reveal>
          {t(ABOUT.lead)}
        </p>
        <p className="about__body" data-reveal>
          {t(ABOUT.body)}
        </p>
      </div>

      <div className="about__domains" data-station="about-domains">
        <h3 className="eyebrow" data-reveal>
          {t({ fr: 'Trois pratiques', en: 'Three practices' })}
        </h3>
        <ol className="domains">
          {ABOUT.domains.map((d, i) => (
            <li key={d.name.en} className="domain" data-reveal style={{ ['--i' as string]: i }}>
              <span className="domain__name">{t(d.name)}</span>
              <span className="domain__note">
                {t(d.note)}
                <span className="domain__proof">{d.proof}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="about__path" data-station="about-path">
        <h3 className="eyebrow" data-reveal>
          {t({ fr: 'Parcours', en: 'Experience' })}
        </h3>
        <ol className="path">
          {ABOUT.experience.map((e) => (
            <li key={e.place} className="path__item" data-reveal>
              <p className="path__when">{t(e.when)}</p>
              <div>
                <h4 className="path__role">
                  {e.place}
                  <span>{t(e.role)}</span>
                </h4>
                <p className="path__text">{t(e.text)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="path__school" data-reveal>
          {t(ABOUT.education)}
        </p>
      </div>
    </section>
  );
}
