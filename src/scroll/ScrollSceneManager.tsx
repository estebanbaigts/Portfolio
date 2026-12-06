import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rig } from '../state/rig';
import { useApp } from '../state/store';
import { CHAPTERS } from './chapters';

/** The scroll-driven part of the rig, restored before every rebuild. */
const SCROLLED_KEYS = ['cam', 'look', 'fov', 'roll', 'frame', 'atmosphere', 'title', 'sea', 'focus'] as const;
type ScrolledState = Pick<typeof rig, (typeof SCROLLED_KEYS)[number]>;

const snapshot = structuredClone(Object.fromEntries(SCROLLED_KEYS.map((k) => [k, rig[k]]))) as ScrolledState;

function restoreRig() {
  const fresh = structuredClone(snapshot);
  for (const key of SCROLLED_KEYS) {
    const value = fresh[key];
    if (typeof value === 'object') Object.assign(rig[key] as object, value);
    else (rig as Record<string, unknown>)[key] = value;
  }
}

/**
 * Builds one master timeline from the chapters' own timelines, each placed at
 * its section's offset. One unit of time is 1 % of the viewport height, so the
 * scroll position maps directly onto the timeline: scrolling back and forth,
 * or jumping, always gives the same scene.
 */
export function ScrollSceneManager() {
  const reducedMotion = useApp((s) => s.reducedMotion);
  const setChapter = useApp((s) => s.setChapter);
  // Another language changes the height of the panels a phone pins.
  const locale = useApp((s) => s.locale);

  useLayoutEffect(() => {
    let ctx: gsap.Context | null = null;
    let width = window.innerWidth;

    const build = () => {
      ctx?.revert();
      restoreRig();
      const vh = window.innerHeight / 100;
      document.documentElement.style.setProperty('--vh', `${vh}px`);

      ctx = gsap.context(() => {
        const master = gsap.timeline({ paused: true });
        const starts: number[] = [];

        for (const chapter of CHAPTERS) {
          const el = document.querySelector<HTMLElement>(`[data-chapter="${chapter.id}"]`);
          if (!el) continue;
          const start = el.offsetTop / vh;
          starts.push(start);
          master.add(chapter.timeline({ el, duration: el.offsetHeight / vh, reducedMotion }), start);
        }

        const sync = () => {
          const t = window.scrollY / vh;
          master.time(Math.min(t, master.duration()));
          let index = 0;
          for (let i = 0; i < starts.length; i++) if (t + 50 >= starts[i]) index = i;
          setChapter(index);
        };

        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: sync, onRefresh: sync });
        sync();
      });
    };

    build();

    let timer = 0;
    const onResize = () => {
      // Mobile browsers resize the viewport while their toolbars slide;
      // only a width change needs a new layout.
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        build();
        ScrollTrigger.refresh();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    // Fonts, images or a language switch change the page height: the
    // chapters move, so the master timeline is rebuilt at the new offsets.
    // A phone also pins its project panels from their height (travel.ts).
    let height = document.body.scrollHeight;
    const panels = new Map<Element, number>();
    const observer = new ResizeObserver((entries) => {
      let changed = Math.abs(document.body.scrollHeight - height) >= 2;
      for (const entry of entries) {
        if (entry.target === document.body) continue;
        const h = (entry.target as HTMLElement).offsetHeight;
        if (Math.abs(h - (panels.get(entry.target) ?? h)) >= 2) changed = true;
        panels.set(entry.target, h);
      }
      if (!changed) return;
      height = document.body.scrollHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        build();
        ScrollTrigger.refresh();
      }, 150);
    });
    observer.observe(document.body);
    document.querySelectorAll('.project__panel').forEach((el) => {
      panels.set(el, (el as HTMLElement).offsetHeight);
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [reducedMotion, setChapter, locale]);

  return null;
}
