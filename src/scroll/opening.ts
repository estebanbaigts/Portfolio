import { gsap } from 'gsap';
import { rig } from '../state/rig';
import { lockScroll } from './smoothScroll';

/**
 * The first seconds: deep blue, the camera drifts out of a cloud bank and the
 * name forms in the sky. Time based; any input speeds it up.
 */
export function playOpening(reducedMotion: boolean, onDone: () => void) {
  if (reducedMotion) {
    rig.intro = 1;
    gsap.set(['[data-opening="signature"]', '[data-opening="chrome"]', '[data-opening="hint"]'], { opacity: 1, y: 0 });
    onDone();
    return () => {};
  }

  lockScroll(true);
  let locked = true;
  const unlock = () => {
    if (!locked) return;
    locked = false;
    lockScroll(false);
  };
  const tl = gsap.timeline({
    onComplete: () => {
      unlock();
      onDone();
    },
  });
  tl.to(rig, { intro: 1, duration: 6, ease: 'power2.inOut' }, 0);
  tl.fromTo('[data-opening="signature"]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: 0.14, duration: 1.3, ease: 'power3.out' }, 4.1);
  tl.fromTo('[data-opening="chrome"]', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 4.4);
  tl.fromTo('[data-opening="hint"]', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1 }, 5.1);

  const hurry = () => tl.timeScale(3.5);
  const events = ['wheel', 'keydown', 'touchstart', 'pointerdown'] as const;
  events.forEach((e) => window.addEventListener(e, hurry, { once: true, passive: true }));

  return () => {
    events.forEach((e) => window.removeEventListener(e, hurry));
    tl.kill();
    unlock();
  };
}
