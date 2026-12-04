import { gsap } from 'gsap';
import { MOOD } from '../../config/moods';
import { rig } from '../../state/rig';
import type { ChapterTimeline } from '../chapters';

/**
 * 01 — The name. The camera drifts toward the bubble letters, the two lines
 * slide apart and the camera flies between them into the next sky.
 */
export const introTimeline: ChapterTimeline = ({ el, duration: d }) => {
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  const at = (f: number) => f * d;

  tl.to(el.querySelector('[data-scroll="signature"]'), { opacity: 0, y: -40, duration: at(0.12) }, at(0.02));
  tl.to(el.querySelector('[data-scroll="hint"]'), { opacity: 0, duration: at(0.06) }, at(0.0));

  // Approach.
  tl.to(rig.cam, { x: -0.6, y: -0.8, z: 11, duration: at(0.42), ease: 'power1.in' }, at(0.02));
  tl.to(rig.look, { x: 0.2, y: 0.1, duration: at(0.42) }, at(0.02));

  // The two lines slide apart and the camera dives between them.
  tl.to(rig.title, { spreadX: 7, spreadY: 4.5, duration: at(0.32), ease: 'power2.in' }, at(0.3));
  tl.to(rig.cam, { x: 0, y: 0, z: -4, duration: at(0.2) }, at(0.44));
  tl.to(rig, { fov: 46, duration: at(0.15), ease: 'sine.inOut', yoyo: true, repeat: 1 }, at(0.42));

  // Out the other side, into a calmer sky.
  tl.to(rig.title, { opacity: 0, duration: at(0.08) }, at(0.6));
  tl.to(rig.cam, { x: 0, y: 0.6, z: -16, duration: at(0.33), ease: 'power2.out' }, at(0.64));
  tl.to(rig.look, { x: 2, y: -0.5, z: -45, duration: at(0.33), ease: 'power2.inOut' }, at(0.58));
  tl.to(rig, { atmosphere: MOOD.calm, duration: at(0.4) }, at(0.58));

  return tl;
};
