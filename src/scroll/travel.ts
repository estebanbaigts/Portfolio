import type { Station } from '../config/world';
import { rig } from '../state/rig';

export interface Stop {
  /** The block of text this framing belongs to. */
  el: HTMLElement;
  station: Station;
  atmosphere?: number;
}

/** Position of an element's centre in the chapter's timeline, in vh, when it crosses the middle of the screen. */
export function centreTime(chapter: HTMLElement, el: HTMLElement) {
  const vh = window.innerHeight / 100;
  const top = el.getBoundingClientRect().top - chapter.getBoundingClientRect().top;
  return (top + el.offsetHeight / 2) / vh - 50;
}

/** On a phone a project panel is pinned low on the screen while its world is shown (see sections.css). */
export const pinsPanels = () => window.matchMedia('(max-width: 760px)').matches;

/** Space left under a pinned panel, in vh. */
const PIN_GAP = 7;

/**
 * Height of the screen with the browser's toolbars shown. Mobile browsers
 * fold their toolbars while scrolling, which moves the bottom of the screen;
 * a panel pinned from the top at this height stays put, and stays in view.
 */
function smallViewport() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:100svh;width:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return h > 0 ? Math.min(h, window.innerHeight) : window.innerHeight;
}

/**
 * Pins a panel low on the screen and returns when it settles and when it
 * starts to leave, in the chapter's timeline (vh). The panel is held from
 * the top of the screen, which does not move when toolbars fold, so the
 * scroll positions match the camera exactly. It rises with the top of its
 * block's content, holds, then leaves with the bottom of its block.
 */
function pinPanel(chapter: HTMLElement, block: HTMLElement, panel: HTMLElement) {
  const vh = window.innerHeight / 100;
  const pinTop = Math.max(0, smallViewport() - PIN_GAP * vh - panel.offsetHeight);
  panel.style.setProperty('--pin-top', `${pinTop}px`);
  const style = getComputedStyle(block);
  const blockTop = block.getBoundingClientRect().top - chapter.getBoundingClientRect().top;
  const contentTop = blockTop + parseFloat(style.paddingTop);
  const contentBottom = blockTop + block.offsetHeight - parseFloat(style.paddingBottom);
  return {
    settle: (contentTop - pinTop) / vh,
    leave: (contentBottom - panel.offsetHeight - pinTop) / vh,
  };
}

/**
 * Flies the camera from stop to stop. The camera arrives a little before a
 * block reaches the middle of the screen, holds while it is read, then
 * leaves for the next one. Returns the time the last hold ends.
 */
export function travel(tl: gsap.core.Timeline, chapter: HTMLElement, stops: Stop[], from = 0, hold = 18) {
  let t = from;
  const pinned = pinsPanels();
  for (const stop of stops) {
    const panel = (stop.el.firstElementChild as HTMLElement | null) ?? stop.el;
    let arrive: number;
    let end: number;
    if (pinned && stop.el.classList.contains('project')) {
      // The flight to this world fills exactly the time its panel takes to
      // rise into place, and the camera holds while the panel is pinned.
      const { settle, leave } = pinPanel(chapter, stop.el, panel);
      arrive = Math.max(t + 1, settle);
      end = Math.max(arrive + 1, leave);
    } else {
      const centre = centreTime(chapter, stop.el);
      // Tall blocks (products) keep the camera still for as long as they are read.
      const stay = Math.max(hold, (panel.offsetHeight * 100) / window.innerHeight / 2 - 30);
      arrive = Math.max(t + 1, centre - stay);
      end = centre + stay;
    }
    const duration = arrive - t;
    const { cam, look, frame, fov } = stop.station;
    tl.to(rig.cam, { ...cam, duration, ease: 'power2.inOut' }, t);
    tl.to(rig.look, { ...look, duration, ease: 'power2.inOut' }, t);
    tl.to(rig, { frame, fov, duration, ease: 'power2.inOut' }, t);
    if (stop.atmosphere !== undefined) tl.to(rig, { atmosphere: stop.atmosphere, duration: duration * 0.8, ease: 'sine.inOut' }, t + duration * 0.1);
    // A slow dolly while the block is read, so the scene never freezes.
    const dx = look.x - cam.x, dy = look.y - cam.y, dz = look.z - cam.z;
    const k = Math.min(1.6 / Math.hypot(dx, dy, dz), 0.2);
    tl.to(rig.cam, { x: cam.x + dx * k, y: cam.y + dy * k, z: cam.z + dz * k, duration: end - arrive, ease: 'none' }, arrive);
    t = end;
  }
  return t;
}

/**
 * Text reveals bound to the scroll: each [data-reveal] element of a block
 * rises into place as the block enters the screen.
 */
export function reveal(tl: gsap.core.Timeline, chapter: HTMLElement, root: ParentNode, reducedMotion: boolean) {
  if (reducedMotion) return;
  const vh = window.innerHeight / 100;
  const chapterTop = chapter.getBoundingClientRect().top;
  const pinned = pinsPanels();
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    // A pinned panel arrives with its world: no fade that would lag behind.
    if (pinned && el.closest('.project__panel')) return;
    // Time at which the element's top reaches 88 % of the screen height.
    const start = Math.max(0, (el.getBoundingClientRect().top - chapterTop) / vh - 88);
    tl.fromTo(el, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 24, ease: 'power2.out' }, start);
  });
}
