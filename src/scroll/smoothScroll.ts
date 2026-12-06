import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/**
 * Lenis drives the scroll on GSAP's ticker, so ScrollTrigger, the timelines
 * and the render loop all read the same position. With reduced motion the
 * page keeps native scrolling.
 */
export function startSmoothScroll(reducedMotion: boolean) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  if (reducedMotion || lenis) return;

  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1.15, touchMultiplier: 1.6 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

let locks = 0;

/** Counted, so a viewer opened from the sheet does not unlock the page under it. */
export function lockScroll(locked: boolean) {
  locks = Math.max(0, locks + (locked ? 1 : -1));
  const on = locks > 0;
  document.documentElement.classList.toggle('is-locked', on);
  if (on) lenis?.stop();
  else lenis?.start();
}

export function scrollToY(y: number, options: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) {
    lenis.scrollTo(y, { immediate: options.immediate, duration: options.duration ?? 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else {
    window.scrollTo({ top: y, behavior: options.immediate ? 'auto' : 'smooth' });
  }
}

export function scrollToElement(el: HTMLElement, options: { immediate?: boolean; duration?: number } = {}) {
  scrollToY(el.getBoundingClientRect().top + window.scrollY, options);
}
