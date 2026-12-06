import { flushSync } from 'react-dom';
import { useApp, type Locale } from '../state/store';

/** How long the wave takes to cross the screen, and how long each text takes to fade (ms). */
const SPREAD = 520;
const FADE = 340;

let busy = false;

/**
 * The texts on screen, as blocks: each text is carried by its nearest
 * non-inline ancestor, and a block inside another one moves with it.
 */
function visibleBlocks(exclude: Element | null): HTMLElement[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const found = new Set<HTMLElement>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let el = n.parentElement;
    // `translate` has no effect on inline boxes.
    while (el && el !== document.body && ['inline', 'contents'].includes(getComputedStyle(el).display)) el = el.parentElement;
    if (!el || el === document.body || el.closest('script, style, noscript')) continue;
    if (exclude && exclude.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    found.add(el);
  }
  return [...found].filter((el) => {
    for (let p = el.parentElement; p; p = p.parentElement) if (found.has(p)) return false;
    return true;
  });
}

/** Delay of each block: the wave rolls out from the language switch. */
function delays(blocks: HTMLElement[], origin: DOMRect) {
  const ox = origin.left + origin.width / 2;
  const oy = origin.top + origin.height / 2;
  const reach = Math.hypot(window.innerWidth, window.innerHeight);
  return blocks.map((el) => {
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(ox, r.left), r.right);
    const y = Math.min(Math.max(oy, r.top), r.bottom);
    return (Math.hypot(x - ox, y - oy) / reach) * SPREAD;
  });
}

/**
 * Changes the language with a wave: the texts on screen leave one after the
 * other, starting from the switch, and come back in the other language.
 * Uses `translate` and `filter` only, so the scroll timelines that drive
 * opacity and transform are left alone.
 */
export function switchLocale(locale: Locale, origin: Element | null) {
  const { locale: current, reducedMotion, setLocale } = useApp.getState();
  if (locale === current || busy) return;
  if (reducedMotion || !origin || !('animate' in Element.prototype)) {
    setLocale(locale);
    return;
  }
  busy = true;
  const from = origin.getBoundingClientRect();
  const skip = origin.closest('.chrome');

  const leaving = visibleBlocks(skip);
  const outDelays = delays(leaving, from);
  const outs = leaving.map((el, i) =>
    el.animate(
      [
        { translate: '0 0', filter: 'blur(0px) opacity(1)' },
        { translate: '0 -0.35em', filter: 'blur(6px) opacity(0)' },
      ],
      { duration: FADE, delay: outDelays[i], easing: 'cubic-bezier(0.55, 0, 0.8, 0.4)', fill: 'forwards' },
    ),
  );

  window.setTimeout(() => {
    flushSync(() => setLocale(locale));
    // Hidden from the very frame the new words appear in.
    const arriving = visibleBlocks(skip);
    const inDelays = delays(arriving, from);
    const ins = arriving.map((el, i) =>
      el.animate(
        [
          { translate: '0 0.45em', filter: 'blur(6px) opacity(0)' },
          { translate: '0 0', filter: 'blur(0px) opacity(1)' },
        ],
        { duration: FADE + 80, delay: inDelays[i], easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' },
      ),
    );
    outs.forEach((a) => a.cancel());
    Promise.all(ins.map((a) => a.finished.catch(() => undefined))).then(() => {
      busy = false;
    });
    if (!ins.length) busy = false;
  }, SPREAD + FADE + 40);
}
