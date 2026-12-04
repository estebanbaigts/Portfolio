import { WEBDESIGN } from '../../content/site';
import { useT } from '../../i18n';
import { useLightbox } from '../../state/lightbox';
import { ChapterMark } from '../parts/ChapterMark';

/** 05 — A digital exhibition of the Ilan Varo site: large plates, few words. */
export function WebDesignSection() {
  const t = useT();
  const open = useLightbox((s) => s.open);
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
              <span>Pl. {String(i + 1).padStart(2, '0')}</span> {t(p.caption)}
            </p>
          </li>
        ))}
      </ol>

      <dl className="gallery__notes" data-station="gallery-notes">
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
    </section>
  );
}
