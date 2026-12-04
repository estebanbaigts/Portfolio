import { useEffect, useRef } from 'react';
import { useT } from '../../i18n';
import { useLightbox } from '../../state/lightbox';
import { lockScroll } from '../../scroll/smoothScroll';

/** Full-screen view of a project visual, in a native <dialog> (focus trap and Escape for free). */
export function Lightbox() {
  const t = useT();
  const { items, index, close, step } = useLightbox();
  const dialog = useRef<HTMLDialogElement>(null);
  const item = items[index];

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (item && !d.open) {
      d.showModal();
      lockScroll(true);
    } else if (!item && d.open) d.close();
  }, [item]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      lockScroll(false);
      close();
    };
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, [close]);

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={item ? t(item.alt) : undefined}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {item && (
        <figure className="lightbox__figure">
          <img src={item.src} alt={t(item.alt)} />
          <figcaption>
            <span className="lightbox__count">
              {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            {t(item.alt)}
          </figcaption>
        </figure>
      )}
      <div className="lightbox__controls">
        {items.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label={t({ fr: 'Image précédente', en: 'Previous image' })}>
              ←
            </button>
            <button type="button" onClick={() => step(1)} aria-label={t({ fr: 'Image suivante', en: 'Next image' })}>
              →
            </button>
          </>
        )}
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t({ fr: 'Fermer', en: 'Close' })}>
          ✕
        </button>
      </div>
    </dialog>
  );
}
