import { useEffect, useRef } from 'react';
import { useT } from '../../i18n';
import { lockScroll } from '../../scroll/smoothScroll';
import { useSheet } from '../../state/sheet';

/**
 * A panel that rises from the bottom of a phone screen with a project's full
 * text. Native <dialog>: focus trap and Escape for free. Closes with the
 * cross, a tap outside, or a swipe down from its top bar.
 */
export function Sheet() {
  const t = useT();
  const { label, render, close } = useSheet();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (render && !d.open) {
      d.showModal();
      d.scrollTop = 0;
      lockScroll(true);
      body.current?.scrollTo(0, 0);
    } else if (!render && d.open) d.close();
  }, [render]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      lockScroll(false);
      if (panel.current) panel.current.style.transform = '';
      close();
    };
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, [close]);

  const onTouchStart = (e: React.TouchEvent) => {
    drag.current = { y: e.touches[0].clientY, dy: 0 };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!drag.current || !panel.current) return;
    drag.current.dy = Math.max(0, e.touches[0].clientY - drag.current.y);
    panel.current.style.transition = 'none';
    panel.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onTouchEnd = () => {
    if (!drag.current || !panel.current) return;
    const far = drag.current.dy > 90;
    panel.current.style.transition = '';
    panel.current.style.transform = '';
    drag.current = null;
    if (far) dialog.current?.close();
  };

  return (
    <dialog ref={dialog} className="sheet" aria-label={label} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
      <div ref={panel} className="sheet__panel">
        <div className="sheet__bar" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
          <span className="sheet__grip" aria-hidden />
          <button type="button" className="sheet__close" onClick={() => dialog.current?.close()} aria-label={t({ fr: 'Fermer', en: 'Close' })}>
            ✕
          </button>
        </div>
        <div ref={body} className="sheet__body" data-lenis-prevent>
          {render?.()}
        </div>
      </div>
    </dialog>
  );
}
