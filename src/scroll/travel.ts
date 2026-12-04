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

/**
 * Flies the camera from stop to stop. The camera arrives a little before a
 * block reaches the middle of the screen, holds while it is read, then
 * leaves for the next one. Returns the time the last hold ends.
 */
export function travel(tl: gsap.core.Timeline, chapter: HTMLElement, stops: Stop[], from = 0, hold = 18) {
  let t = from;
  for (const stop of stops) {
    const centre = centreTime(chapter, stop.el);
    // Tall blocks (products) keep the camera still for as long as they are read.
    const panel = (stop.el.firstElementChild as HTMLElement | null) ?? stop.el;
    const stay = Math.max(hold, (panel.offsetHeight * 100) / window.innerHeight / 2 - 30);
    const arrive = Math.max(t + 1, centre - stay);
    const duration = arrive - t;
    const { cam, look, frame, fov } = stop.station;
    tl.to(rig.cam, { ...cam, duration, ease: 'power2.inOut' }, t);
    tl.to(rig.look, { ...look, duration, ease: 'power2.inOut' }, t);
    tl.to(rig, { frame, fov, duration, ease: 'power2.inOut' }, t);
    if (stop.atmosphere !== undefined) tl.to(rig, { atmosphere: stop.atmosphere, duration: duration * 0.8, ease: 'sine.inOut' }, t + duration * 0.1);
    // A slow dolly while the block is read, so the scene never freezes.
    const dx = look.x - cam.x, dy = look.y - cam.y, dz = look.z - cam.z;
    const k = Math.min(1.6 / Math.hypot(dx, dy, dz), 0.2);
    tl.to(rig.cam, { x: cam.x + dx * k, y: cam.y + dy * k, z: cam.z + dz * k, duration: centre + stay - arrive, ease: 'none' }, arrive);
    t = centre + stay;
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
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    // Time at which the element's top reaches 88 % of the screen height.
    const start = Math.max(0, (el.getBoundingClientRect().top - chapterTop) / vh - 88);
    tl.fromTo(el, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 24, ease: 'power2.out' }, start);
  });
}
