import type { ReactNode } from 'react';
import { STATUS_LABEL, type Product, type Project } from '../../content/projects';
import { useT, type Localized } from '../../i18n';
import { useLightbox } from '../../state/lightbox';
import { useSheet } from '../../state/sheet';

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
  idea: { fr: 'L’idée', en: 'The idea' },
  experience: { fr: 'L’expérience', en: 'The experience' },
  challenges: { fr: 'Défis techniques', en: 'Technical challenges' },
  featured: { fr: 'Projet phare', en: 'Flagship' },
  visuals: { fr: 'Visuels', en: 'Visuals' },
  details: { fr: 'Détails', en: 'Details' },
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

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="ticks">
      {items.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
}

/** An experiment: the idea, what you live through, what was hard, what was chosen. */
function ExperimentFacts({ project }: { project: Project }) {
  const t = useT();
  return (
    <dl className="project__facts" data-reveal>
      <div>
        <dt>{t(LABELS.idea)}</dt>
        <dd>{t(project.concept)}</dd>
      </div>
      <div>
        <dt>{t(LABELS.experience)}</dt>
        <dd>{t(project.experience)}</dd>
      </div>
      <div className="project__facts-wide">
        <dt>{t(LABELS.challenges)}</dt>
        <dd>
          <Ticks items={t(project.challenges)} />
        </dd>
      </div>
      <div className="project__facts-wide">
        <dt>{t(LABELS.choices)}</dt>
        <dd>
          <Ticks items={t(project.choices)} />
        </dd>
      </div>
    </dl>
  );
}

/** Everything after the summary: what a phone keeps in the sheet. */
export function ProjectDetails({ project }: { project: Project | Product }) {
  const t = useT();
  const openLightbox = useLightbox((s) => s.open);
  const product = isProduct(project) ? project : null;

  return (
    <>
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
        <ExperimentFacts project={project as Project} />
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
    </>
  );
}

function ProjectSummary({ project }: { project: Project | Product }) {
  const t = useT();
  return <p className="project__summary">{t(project.summary)}</p>;
}

/** The head of a project: status, name, kicker, version. */
function ProjectHead({ project, headingId }: { project: Project | Product; headingId?: string }) {
  const t = useT();
  return (
    <header className="project__head" data-reveal>
      <p className="project__meta">
        <span className={`status status--${project.status}`}>{t(STATUS_LABEL[project.status])}</span>
        {'featured' in project && project.featured && <span className="project__flag">{t(LABELS.featured)}</span>}
      </p>
      <h3 id={headingId} className="project__name">
        {project.name}
      </h3>
      <p className="project__kicker">{t(project.kicker)}</p>
      {project.statusNote && <p className="project__note">{t(project.statusNote)}</p>}
    </header>
  );
}

/**
 * One project, as a panel that floats beside its 3D scene. Experiments get a
 * short read; products also tell the problem, the concept and the build.
 * On a phone the panel keeps only its head and summary, low on the screen so
 * the world stays in view, and the rest opens in a sheet.
 */
export function ProjectArticle({ project, side }: { project: Project | Product; index?: string; side: 'left' | 'right' }) {
  const t = useT();
  const openSheet = useSheet((s) => s.open);
  const product = isProduct(project) ? project : null;
  const headingId = `project-${project.id}`;

  return (
    <article className={`project project--${side}${product ? ' project--product' : ''}${!product && (project as Project).featured ? ' project--feature' : ''}`} data-station={project.id} aria-labelledby={headingId}>
      <div className="project__panel">
        <ProjectHead project={project} headingId={headingId} />

        <p className="project__summary" data-reveal>
          {t(project.summary)}
        </p>

        <div className="project__more">
          <ProjectDetails project={project} />
        </div>

        <p className="project__actions" data-reveal>
          <button
            type="button"
            className="more-button"
            onClick={() =>
              openSheet(project.name, () => (
                <div className={`sheet__project${product ? ' project--product' : ''}`}>
                  <ProjectHead project={project} />
                  <ProjectSummary project={project} />
                  <ProjectDetails project={project} />
                </div>
              ))
            }
          >
            {t(LABELS.details)}
          </button>
          {project.live && <ExternalLink href={project.live}>{t(LABELS.live)}</ExternalLink>}
        </p>
      </div>
    </article>
  );
}
