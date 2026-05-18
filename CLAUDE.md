# CLAUDE.md

Este archivo proporciona orientación a Claude Code (claude.ai/code) al trabajar con el código de este repositorio.

## Resumen del Proyecto

Quimera Group — sitio web de una agencia de marketing/tecnología construido con React 19, TypeScript, Vite 7 y Tailwind CSS v4. El sitio está en español y presenta servicios (marketing, desarrollo web, automatización, ads), equipo, metodología e información de contacto.

## Comandos

- **Servidor de desarrollo:** `npm run dev`
- **Compilar:** `npm run build` (ejecuta `tsc -b && vite build`)
- **Lint:** `npm run lint`
- **Vista previa del build:** `npm run preview`

## Arquitectura

- **Enrutamiento:** React Router v7 con `createBrowserRouter` en `src/router/router.tsx`. Actualmente dos rutas: `/` (Home) y `/services`.
- **Animaciones:** Se usan dos sistemas de animación juntos:
  - **Lenis + GSAP:** Scroll suave mediante `SmoothScrollProvider` (envuelve toda la app en `main.tsx`). GSAP ScrollTrigger se usa para animaciones de tarjetas con scroll en la página de Servicios.
  - **Motion (Framer Motion v12):** Usado para animaciones de fade/slide al entrar en viewport en la página Home (`useInView`, `motion.div`, `whileInView`).
- **Estilos:** Tailwind CSS v4 integrado como plugin de Vite (`@tailwindcss/vite`). CSS personalizado en `App.css` define la clase `.title` (fuente Space Grotesk) y estilos de tarjetas sticky usados en la página de Servicios. Estilos globales importados en `index.css`.
- **Íconos:** `lucide-react` para íconos SVG.

## Patrones Clave

- Las páginas están en `src/pages/`, los componentes compartidos en `src/components/`.
- Los componentes `Navbar` y `FooterHome` se reutilizan en todas las páginas.
- Los assets estáticos (imágenes, video, fuentes) están en `src/assets/` y se referencian con rutas relativas `src/assets/...` directamente en JSX.
- La página de Servicios usa un patrón de ref-callback (`addCard`) para recolectar elementos DOM para animaciones batch de GSAP, con `useLayoutEffect` ligado a `location.pathname` para limpieza en cambios de ruta.
