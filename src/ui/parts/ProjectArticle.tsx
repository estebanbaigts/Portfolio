import type { ReactNode } from 'react';
import { STATUS_LABEL, type Product, type Project } from '../../content/projects';
import { useT, type Localized } from '../../i18n';
import { useLightbox } from '../../state/lightbox';

const isProduct = (p: Project | Product): p is Product => 'problem' in p;

const LABELS = {
  live: { fr: 'Voir le projet', en: 'Open the project' },
  repo: { fr: 'Code source', en: 'Source code' },
  noLive: { fr: 'Pas de version en ligne pour l’instant', en: 'No live version for now' },
  stack: { fr: 'Stack', en: 'Stack' },
  problem: { fr: 'Le problème', en: 'The problem' },
  concept: { fr: 'Le concept', en: 'The concept' },
  features: { fr: 'Ce qu’il fait', en: 'What it does' },
  architecture: { fr: 'Architecture', en: 'Architecture' },
  choices: { fr: 'Choix de conception', en: 'Design choices' },
  limits: { fr: 'Ses limites, dites clairement', en: 'Its limits, stated plainly' },
  visuals: { fr: 'Visuels', en: 'Visuals' },
  noVisual: { fr: 'Outil en ligne de commande : pas de capture publiée.', en: 'A command-line tool: no published screenshot.' },
} satisfies Record<string, Localized>;

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      <span>{children}</span>
      <span className="link__arrow" aria-hidden>
        ↗
      </span>
    </a>
  );
}

/**
 * One project, as a panel that floats beside its 3D scene. Experiments get a
 * short read; products also tell the problem, the concept and the build.
 */
export function ProjectArticle({ project, index, side }: { project: Project | Product; index: string; side: 'left' | 'right' }) {
  const t = useT();
  const openLightbox = useLightbox((s) => s.open);
  const product = isProduct(project) ? project : null;
  const headingId = `project-${project.id}`;

  return (
    <article className={`project project--${side}${product ? ' project--product' : ''}`} data-station={project.id} aria-labelledby={headingId}>
      <div className="project__panel">
        <header className="project__head" data-reveal>
          <p className="project__meta">
            <span className="project__index">{index}</span>
            <span className={`status status--${project.status}`}>{t(STATUS_LABEL[project.status])}</span>
          </p>
          <h3 id={headingId} className="project__name">
            {project.name}
          </h3>
          <p className="project__kicker">{t(project.kicker)}</p>
          {project.statusNote && <p className="project__note">{t(project.statusNote)}</p>}
        </header>

        <p className="project__summary" data-reveal>
          {t(project.summary)}
        </p>

        {product ? (
          <dl className="project__facts" data-reveal>
            <div>
              <dt>{t(LABELS.problem)}</dt>
              <dd>{t(product.problem)}</dd>
            </div>
            <div>
              <dt>{t(LABELS.concept)}</dt>
              <dd>{t(product.concept)}</dd>
            </div>
            <div className="project__facts-wide">
              <dt>{t(LABELS.features)}</dt>
              <dd>
                <ul className="ticks">
                  {t(product.features).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>{t(LABELS.architecture)}</dt>
              <dd>{t(product.architecture)}</dd>
            </div>
            <div>
              <dt>{t(LABELS.choices)}</dt>
              <dd>
                <ul className="ticks">
                  {t(product.choices).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </dd>
            </div>
            {product.limits && (
              <div className="project__facts-wide project__limits">
                <dt>{t(LABELS.limits)}</dt>
                <dd>
                  <ul className="ticks">
                    {t(product.limits).map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <ul className="ticks project__highlights" data-reveal>
            {t((project as Project).highlights).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}

        <p className="project__stack" data-reveal>
          <span className="sr-only">{t(LABELS.stack)} : </span>
          {project.tech.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </p>

        {project.media.length > 0 ? (
          <ul className="project__media" data-reveal aria-label={t(LABELS.visuals)}>
            {project.media.map((m, i) => (
              <li key={m.src} style={{ aspectRatio: String(Math.max(m.ratio, 1.2)) }}>
                <button type="button" onClick={() => openLightbox(project.media, i)}>
                  <img src={m.src} alt={t(m.alt)} loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="project__note" data-reveal>
            {t(LABELS.noVisual)}
          </p>
        )}

        <p className="project__links" data-reveal>
          {project.live ? <ExternalLink href={project.live}>{t(LABELS.live)}</ExternalLink> : <span className="project__note">{t(LABELS.noLive)}</span>}
          {product?.extraLinks?.map((l) => (
            <ExternalLink key={l.href} href={l.href}>
              {t(l.label)}
            </ExternalLink>
          ))}
          <ExternalLink href={project.repo}>{t(LABELS.repo)}</ExternalLink>
        </p>
      </div>
    </article>
  );
}
