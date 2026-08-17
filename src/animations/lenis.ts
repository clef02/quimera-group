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

/**
 * Salta al tope al instante. Lo usa el Layout al cambiar de ruta.
 *
 * NO uses `window.scrollTo(0, 0)` para esto: mueve la página pero deja los
 * contadores internos de Lenis (animatedScroll / targetScroll) en el valor
 * viejo, así que el primer gesto de scroll del usuario rebota de un salto a
 * donde estaba antes. Hay que pasar por la instancia para que quede sincronizada.
 *
 * `force: true` hace que funcione también con Lenis pausado — si no, un reset
 * disparado con un modal abierto (stopLenis) se ignora en silencio.
 */
export const scrollToTop = () => {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true, force: true });
    return;
  }
  // Sin Lenis montado todavía: scroll nativo, que acá sí es lo correcto.
  window.scrollTo({ top: 0 });
};
