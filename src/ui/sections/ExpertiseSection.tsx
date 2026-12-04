import { EXPERTISE } from '../../content/site';
import { useT } from '../../i18n';
import { ChapterMark } from '../parts/ChapterMark';

/**
 * 06 — The technical ground, read like altitude layers: each band names the
 * tools and the projects whose code proves them.
 */
export function ExpertiseSection() {
  const t = useT();
  return (
    <section className="chapter chapter--expertise" data-chapter="expertise" aria-labelledby="expertise-title">
      <header className="chapter-head" data-station="expertise">
        <ChapterMark index="06" label={{ fr: 'Expertise', en: 'Expertise' }} />
        <h2 id="expertise-title" className="chapter-title" data-reveal>
          {t({ fr: 'Expertise &', en: 'Expertise &' })}
          <br />
          <em>{t({ fr: 'technologies', en: 'technologies' })}</em>
        </h2>
        <p className="chapter-intro" data-reveal>
          {t({
            fr: 'Uniquement ce que le code des projets utilise vraiment. Chaque outil renvoie aux projets qui le prouvent.',
            en: 'Only what the projects’ code really uses. Every tool points to the projects that prove it.',
          })}
        </p>
      </header>

      <ol className="strata" data-station="expertise-strata">
        {EXPERTISE.map((g, i) => (
          <li key={g.title.en} className="stratum" data-reveal>
            <p className="stratum__index" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </p>
            <div className="stratum__text">
              <h3>{t(g.title)}</h3>
              <p>{t(g.text)}</p>
            </div>
            <ul className="stratum__tools">
              {g.items.map((it) => (
                <li key={it.name}>
                  <span className="tool">{it.name}</span>
                  <span className="tool__proof">{it.projects.join(' · ')}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
