import { gsap } from 'gsap';
import { MOOD } from '../../config/moods';
import { stationAt, WORLD, type Place } from '../../config/world';
import { rig } from '../../state/rig';
import type { ChapterContext, ChapterTimeline } from '../chapters';
import { reveal, travel, type Stop } from '../travel';

const block = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-station="${id}"]`);

/** A chapter timeline made of camera stops and text reveals. */
function chapter(stops: (el: HTMLElement) => (Stop | null)[], extra?: (tl: gsap.core.Timeline, ctx: ChapterContext) => void): ChapterTimeline {
  return (ctx) => {
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    travel(tl, ctx.el, stops(ctx.el).filter((s): s is Stop => !!s?.el));
    reveal(tl, ctx.el, ctx.el, ctx.reducedMotion);
    extra?.(tl, ctx);
    return tl;
  };
}

const stop = (el: HTMLElement | null, station: Stop['station'], atmosphere?: number): Stop | null => (el ? { el, station, atmosphere } : null);

/** 02 — A calm sky and a floating architecture. */
export const aboutTimeline = chapter((el) => [
  stop(block(el, 'about'), stationAt('about', { side: 'left', distance: 15, orbit: 0.3, height: 2 }), MOOD.calm),
  stop(block(el, 'about-domains'), stationAt('about', { side: 'right', distance: 12, orbit: -0.45, height: -0.5 })),
  stop(block(el, 'about-path'), stationAt('about', { side: 'left', distance: 17, orbit: 0.6, height: 3 })),
]);

/** Experiments and products: one world per project, alternating sides. */
const showcase = (ids: Place[], first: Place) =>
  chapter((el) => [
    stop(el.querySelector('.chapter-head'), { ...stationAt(first, { side: 'none', distance: 34, height: 7 }), fov: 34 }, MOOD[first as keyof typeof MOOD]),
    ...ids.map((id, i) =>
      stop(block(el, id), stationAt(id, { side: i % 2 ? 'right' : 'left', distance: 15, orbit: i % 2 ? -0.3 : 0.3, height: 1.6 }), MOOD[id as keyof typeof MOOD]),
    ),
  ]);

export const experimentsTimeline = showcase(['summit', 'automata', 'void', 'ocean'], 'summit');
export const productsTimeline = showcase(['yumi', 'luxmeter', 'poterne'], 'yumi');

/** 05 — A dark gallery where the prints float. */
export const webdesignTimeline = chapter((el) => [
  stop(block(el, 'gallery'), stationAt('gallery', { side: 'left', distance: 19, orbit: 0.2, height: 1.5 }), MOOD.gallery),
  stop(block(el, 'gallery-plates'), { ...stationAt('gallery', { side: 'none', distance: 24, height: 7 }), fov: 40 }),
  stop(block(el, 'gallery-notes'), stationAt('gallery', { side: 'none', distance: 17, orbit: -0.6, height: -2 })),
]);

/** 06 — Up into the stratosphere. */
export const expertiseTimeline = chapter((el) => [
  stop(block(el, 'expertise'), stationAt('expertise', { side: 'left', distance: 16, height: -1 }), MOOD.stratosphere),
  stop(block(el, 'expertise-strata'), { ...stationAt('expertise', { side: 'right', distance: 20, height: 3 }), fov: 40 }),
]);

/** 07 — Above the sea of clouds, at golden hour. */
export const contactTimeline = chapter(
  (el) => [
    stop(block(el, 'contact'), {
      cam: { x: 0, y: WORLD.contact.y + 2, z: WORLD.contact.z + 30 },
      look: { x: 0, y: WORLD.contact.y - 9, z: WORLD.contact.z - 40 },
      frame: 0,
      fov: 44,
    }, MOOD.golden),
  ],
  (tl, { el }) => {
    const vh = window.innerHeight / 100;
    tl.fromTo(rig, { sea: 0 }, { sea: 1, duration: Math.max(40, el.offsetHeight / vh - 100), ease: 'power1.out', immediateRender: false }, 0);
  },
);
