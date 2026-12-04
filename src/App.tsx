import { useEffect, useState, type ComponentType } from 'react';
import { useApp } from './state/store';
import { ScrollSceneManager } from './scroll/ScrollSceneManager';
import { playOpening } from './scroll/opening';
import { startSmoothScroll } from './scroll/smoothScroll';
import { Chrome } from './ui/Chrome';
import { Loader } from './ui/Loader';
import { IntroSection } from './ui/sections/IntroSection';

export function App() {
  const { webgl, quality, reducedMotion, phase, locale, markLoaded, setPhase } = useApp();
  const [Scene, setScene] = useState<ComponentType | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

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
      <main id="content">
        <IntroSection />
        <section className="chapter" data-chapter="about" style={{ height: '200vh' }} />
      </main>
      <ScrollSceneManager />
    </>
  );
}
