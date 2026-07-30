import type Lenis from "lenis";

/**
 * Instancia única de Lenis + los helpers para manejarla desde cualquier lado.
 *
 * POR QUÉ ESTÁ SEPARADO DE SmoothScrollProvider.tsx
 * Un archivo que exporta un componente NO puede exportar además funciones
 * sueltas: el Fast Refresh de Vite pierde el rastro del módulo y en vez de
 * refrescar el componente recarga la página entera, perdiendo el estado. Es lo
 * que marcaba react-refresh/only-export-components. El provider quedó con un
 * solo export (el componente) y todo lo demás vive acá.
 */
let lenisInstance: Lenis | null = null;

/** La registra el SmoothScrollProvider al montar; pasa null al desmontar. */
export const setLenisInstance = (instance: Lenis | null) => {
  lenisInstance = instance;
};

/** Pausa el scroll suave global. Usar al abrir un modal/overlay. */
export const stopLenis = () => lenisInstance?.stop();
/** Reanuda el scroll suave global. Usar al cerrar el modal/overlay. */
export const startLenis = () => lenisInstance?.start();
/** Hace scroll suave hacia un elemento (o selector). Usado por el índice del blog. */
export const scrollToEl = (target: string | HTMLElement, offset = 0) =>
  lenisInstance?.scrollTo(target, { offset, duration: 1.2 });
