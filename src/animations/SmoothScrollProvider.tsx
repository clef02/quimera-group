import {useLayoutEffect } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenisInstance } from "./lenis";

gsap.registerPlugin(ScrollTrigger);

// Este archivo exporta SOLO el componente, a propósito. Los helpers para
// manejar la instancia (stopLenis/startLenis/scrollToEl) viven en ./lenis.ts:
// mezclarlos acá rompe el Fast Refresh de Vite.

export const SmoothScrollProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  useLayoutEffect(() => {

    const lenis = new Lenis({
      duration: 1.6,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.5,
    });
    setLenisInstance(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(ticker);
      setLenisInstance(null);
    };

  }, []);

  return children;
};
