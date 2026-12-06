import { EXPERIMENTS } from '../../content/projects';
import { useT } from '../../i18n';
import { ChapterMark } from '../parts/ChapterMark';
import { ProjectArticle } from '../parts/ProjectArticle';

/** 03 — Four real-time experiments, each in its own world, OCEAN first. */
export function ExperimentsSection() {
  const t = useT();
  return (
    <section className="chapter chapter--projects" data-chapter="experiments" aria-labelledby="experiments-title">
      <header className="chapter-head">
        <ChapterMark index="03" label={{ fr: 'Expérimentations', en: 'Experiments' }} />
        <h2 id="experiments-title" className="chapter-title" data-reveal>
          {t({ fr: 'Expériences', en: 'Selected' })}
          <br />
          <em>{t({ fr: 'choisies', en: 'Experiments' })}</em>
        </h2>
        <p className="chapter-intro" data-reveal>
          {t({
            fr: 'Quatre expériences en temps réel, chacune avec son propre monde, à commencer par OCEAN: The Deep. Toutes sont publiques, du premier shader au dernier commit.',
            en: 'Four real-time experiences, each with a world of its own, starting with OCEAN: The Deep. All of them are public, from the first shader to the last commit.',
          })}
        </p>
      </header>
      {EXPERIMENTS.map((p, i) => (
        <ProjectArticle key={p.id} project={p} index={`03.${i + 1}`} side={i % 2 ? 'right' : 'left'} />
      ))}
    </section>
  );
}
