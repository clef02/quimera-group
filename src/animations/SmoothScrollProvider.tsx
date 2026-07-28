import {useLayoutEffect } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Instancia única de Lenis — se expone para poder pausar el scroll suave
// global cuando hay un overlay/modal abierto (ej. ProjectSheet).
let lenisInstance: Lenis | null = null;

/** Pausa el scroll suave global. Usar al abrir un modal/overlay. */
export const stopLenis = () => lenisInstance?.stop();
/** Reanuda el scroll suave global. Usar al cerrar el modal/overlay. */
export const startLenis = () => lenisInstance?.start();
/** Hace scroll suave hacia un elemento (o selector). Usado por el índice del blog. */
export const scrollToEl = (target: string | HTMLElement, offset = 0) =>
  lenisInstance?.scrollTo(target, { offset, duration: 1.2 });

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
    lenisInstance = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(ticker);
      lenisInstance = null;
    };

  }, []);

  return children;
};
