import { introTimeline } from './timelines/intro';
import { aboutTimeline, contactTimeline, experimentsTimeline, expertiseTimeline, productsTimeline, webdesignTimeline } from './timelines/chapters';

export interface ChapterContext {
  /** The chapter's <section>. */
  el: HTMLElement;
  /** Length of the chapter in viewport heights × 100 (the timeline's time unit). */
  duration: number;
  reducedMotion: boolean;
}

export type ChapterTimeline = (ctx: ChapterContext) => gsap.core.Timeline;

export type ChapterId = 'intro' | 'about' | 'experiments' | 'products' | 'webdesign' | 'expertise' | 'contact';

export interface Chapter {
  id: ChapterId;
  timeline: ChapterTimeline;
}

/** The journey, in scroll order. Each chapter owns its timeline. */
export const CHAPTERS: Chapter[] = [
  { id: 'intro', timeline: introTimeline },
  { id: 'about', timeline: aboutTimeline },
  { id: 'experiments', timeline: experimentsTimeline },
  { id: 'products', timeline: productsTimeline },
  { id: 'webdesign', timeline: webdesignTimeline },
  { id: 'expertise', timeline: expertiseTimeline },
  { id: 'contact', timeline: contactTimeline },
];
