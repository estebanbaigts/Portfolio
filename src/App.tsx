import { useEffect, useState, type ComponentType } from 'react';
import { useApp } from './state/store';
import { ScrollSceneManager } from './scroll/ScrollSceneManager';
import { playOpening } from './scroll/opening';
import { startSmoothScroll } from './scroll/smoothScroll';
import { Chrome } from './ui/Chrome';
import { Loader } from './ui/Loader';
import { Lightbox } from './ui/parts/Lightbox';
import { Sheet } from './ui/parts/Sheet';
import { ProgressRail } from './ui/ProgressRail';
import { YumiLive } from './ui/YumiLive';
import { AboutSection } from './ui/sections/AboutSection';
import { ContactSection } from './ui/sections/ContactSection';
import { ExperimentsSection } from './ui/sections/ExperimentsSection';
import { ExpertiseSection } from './ui/sections/ExpertiseSection';
import { IntroSection } from './ui/sections/IntroSection';
import { ProductsSection } from './ui/sections/ProductsSection';
import { WebDesignSection } from './ui/sections/WebDesignSection';

export function App() {
  const { webgl, quality, reducedMotion, phase, locale, markLoaded, setPhase } = useApp();
  const [Scene, setScene] = useState<ComponentType | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // About and contact fly over pale skies: fixed controls switch to ink.
  const chapter = useApp((s) => s.chapter);
  useEffect(() => {
    document.documentElement.dataset.tone = (chapter === 1 || chapter === 6) && webgl ? 'dark' : 'light';
  }, [chapter, webgl]);

  useEffect(() => {
    document.documentElement.classList.toggle('no-webgl', !webgl);
    startSmoothScroll(reducedMotion);
    document.fonts.ready.then(() => markLoaded('fonts'));

    if (!webgl) {
      setPhase('opening');
      return;
    }
    let cancelled = false;
    import('./three/entry')
      .then(async (m) => {
        await m.loadSceneAssets(quality.noiseSize, markLoaded);
        if (!cancelled) setScene(() => m.Experience);
      })
      .catch(() => {
        document.documentElement.classList.add('no-webgl');
        setPhase('opening');
      });
    return () => {
      cancelled = true;
    };
  }, [webgl, quality, reducedMotion, markLoaded, setPhase]);

  useEffect(() => {
    if (phase !== 'opening') return;
    return playOpening(reducedMotion || !webgl, () => setPhase('ready'));
  }, [phase, reducedMotion, webgl, setPhase]);

  return (
    <>
      {Scene && <Scene />}
      <Loader />
      <Chrome />
      <ProgressRail />
      {webgl && <YumiLive />}
      <main id="content">
        <IntroSection />
        <AboutSection />
        <ExperimentsSection />
        <ProductsSection />
        <WebDesignSection />
        <ExpertiseSection />
        <ContactSection />
      </main>
      <Sheet />
      <Lightbox />
      <ScrollSceneManager />
    </>
  );
}
