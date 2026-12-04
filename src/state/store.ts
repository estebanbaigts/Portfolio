import { create } from 'zustand';
import { detectQuality, prefersReducedMotion, supportsWebGL2, type QualitySettings } from '../lib/quality';

export type Locale = 'fr' | 'en';
export type Phase = 'loading' | 'opening' | 'ready';
export type LoadStep = 'fonts' | 'noise' | 'title' | 'shaders';

function initialLocale(): Locale {
  const param = new URLSearchParams(location.search).get('lang');
  if (param === 'fr' || param === 'en') return param;
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

interface AppState {
  locale: Locale;
  phase: Phase;
  loaded: LoadStep[];
  /** Index of the chapter under the viewport centre. */
  chapter: number;
  webgl: boolean;
  reducedMotion: boolean;
  quality: QualitySettings;
  setLocale: (locale: Locale) => void;
  setPhase: (phase: Phase) => void;
  markLoaded: (step: LoadStep) => void;
  setChapter: (chapter: number) => void;
}

export const useApp = create<AppState>((set) => ({
  locale: initialLocale(),
  phase: 'loading',
  loaded: [],
  chapter: 0,
  webgl: supportsWebGL2() && !new URLSearchParams(location.search).has('nowebgl'),
  reducedMotion: prefersReducedMotion(),
  quality: detectQuality(),
  setLocale: (locale) => {
    const url = new URL(location.href);
    url.searchParams.set('lang', locale);
    history.replaceState(null, '', url);
    set({ locale });
  },
  setPhase: (phase) => set({ phase }),
  markLoaded: (step) => set((s) => (s.loaded.includes(step) ? s : { loaded: [...s.loaded, step] })),
  setChapter: (chapter) => set((s) => (s.chapter === chapter ? s : { chapter })),
}));
