import React, { createContext, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  scrollToSection: (selectorOrTop: string | number) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToSection: () => {},
});

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lenisRef = useRef<Lenis | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToSection = (selectorOrTop: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(selectorOrTop, { duration: 1.4 });
    } else if (typeof selectorOrTop === 'number') {
      window.scrollTo({ top: selectorOrTop, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else {
      const el = document.querySelector(selectorOrTop);
      el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <SmoothScrollContext.Provider value={{ scrollToSection }}>
      {children}
    </SmoothScrollContext.Provider>
  );
};

export const useSmoothScroll = () => useContext(SmoothScrollContext);
