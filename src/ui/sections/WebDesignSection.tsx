import { WEBDESIGN } from '../../content/site';
import { useT } from '../../i18n';
import { useLightbox } from '../../state/lightbox';
import { useSheet } from '../../state/sheet';
import { ChapterMark } from '../parts/ChapterMark';

/** 05 — A digital exhibition of the Ilan Varo site: large plates, few words. */
export function WebDesignSection() {
  const t = useT();
  const open = useLightbox((s) => s.open);
  const openSheet = useSheet((s) => s.open);
  const media = WEBDESIGN.plates.map((p) => p.media);

  return (
    <section className="chapter chapter--gallery" data-chapter="webdesign" aria-labelledby="webdesign-title">
      <header className="gallery__head" data-station="gallery">
        <ChapterMark index="05" label={{ fr: 'Web design', en: 'Web design' }} />
        <h2 id="webdesign-title" className="gallery__title" data-reveal>
          {WEBDESIGN.name}
          <span className="gallery__role">{t(WEBDESIGN.role)}</span>
        </h2>
        <p className="gallery__summary" data-reveal>
          {t(WEBDESIGN.summary)}
        </p>
        <p className="project__links" data-reveal>
          <a className="link" href={WEBDESIGN.live} target="_blank" rel="noreferrer">
            <span>{t({ fr: 'Visiter l’exposition', en: 'Visit the exhibition' })}</span>
            <span className="link__arrow" aria-hidden>
              ↗
            </span>
          </a>
          <a className="link" href={WEBDESIGN.repo} target="_blank" rel="noreferrer">
            <span>{t({ fr: 'Code source', en: 'Source code' })}</span>
            <span className="link__arrow" aria-hidden>
              ↗
            </span>
          </a>
        </p>
      </header>

      <ol className="plates" data-station="gallery-plates">
        {WEBDESIGN.plates.map((p, i) => (
          <li key={p.media.src} className={`plate plate--${p.size}`} data-reveal>
            <button type="button" onClick={() => open(media, i)}>
              <img src={p.media.src} alt={t(p.media.alt)} loading="lazy" decoding="async" style={{ aspectRatio: String(p.media.ratio) }} />
            </button>
            <p className="plate__caption">
              {t(p.caption)}
            </p>
          </li>
        ))}
      </ol>

      <div className="gallery__notes-wrap" data-station="gallery-notes">
        <GalleryNotes />
        <p className="project__actions" data-reveal>
          <button
            type="button"
            className="more-button"
            onClick={() =>
              openSheet(WEBDESIGN.name, () => (
                <div className="sheet__gallery">
                  <h3 className="project__name">{WEBDESIGN.name}</h3>
                  <GalleryNotes />
                </div>
              ))
            }
          >
            {t({ fr: 'Détails', en: 'Details' })}
          </button>
        </p>
      </div>
    </section>
  );
}

/** How the site was built: route, texture, type, palette, interaction. */
function GalleryNotes() {
  const t = useT();
  return (
    <dl className="gallery__notes">
      {WEBDESIGN.notes.map((n) => (
        <div key={n.title.en} data-reveal>
          <dt>{t(n.title)}</dt>
          <dd>
            {t(n.text)}
            {n.swatches && (
              <span className="swatches" aria-hidden>
                {n.swatches.map((c) => (
                  <span key={c} style={{ background: c }} />
                ))}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
