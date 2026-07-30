# CLAUDE.md

Este archivo proporciona orientación a Claude Code (claude.ai/code) al trabajar con el código de este repositorio.

## Resumen del Proyecto

Quimera Group — sitio de una agencia de marketing/tecnología con sede en **Bolivia**, construido con React 19, TypeScript, Vite 7 y Tailwind CSS v4. Todo el contenido está en español. Dominio de producción: `https://groupquimera.com.bo`.

El sitio tiene tres partes:

1. **Sitio público** — home, servicios, proyectos, nosotros, contacto, y cinco landings de servicio orientadas a SEO.
2. **Blog administrable** — los artículos salen de la API; `src/data/blog.ts` es el fallback estático si la API no responde.
3. **Panel admin** (`/admin`) — login con JWT; administra blog, proyectos, leads/CRM, analítica y configuración del sitio.

**El backend vive en otro repo:** `quimera-group-api` (NestJS). Este front no lleva ninguna API key — Groq, Deepgram y Resend son server-side.

## Comandos

- **Desarrollo:** `npm run dev`
- **Compilar:** `npm run build` — `tsc -b` + build de cliente + build SSR + `scripts/prerender.mjs`
- **Compilar solo SPA:** `npm run build:spa` (sin pre-render; para iterar rápido)
- **Lint:** `npm run lint` — está en cero, y CI lo bloquea
- **Tests:** `npm test` (vitest)
- **Vista previa:** `npm run preview`

> ⚠️ `npm run preview` **no** refleja cómo sirve producción: hace SPA fallback, así que sin barra final devuelve la home en todas las rutas y da 200 en URLs inexistentes. Producción usa nginx con `try_files $uri $uri/ =404`. Ver [deploy/README.md](deploy/README.md).

## Arquitectura

- **Enrutamiento:** React Router v7. `src/router/routes.tsx` tiene la definición compartida (la usan el cliente y el SSR); `src/router/router.tsx` arma el `createBrowserRouter`. Hay **18 rutas**: 12 públicas, 3 redirects de las URLs viejas en inglés (`/services` → `/servicios`), el catch-all `*` y dos de admin.
- **Pre-render:** `PRERENDER_ROUTES` en `routes.tsx` lista las rutas que `scripts/prerender.mjs` convierte a HTML estático, una carpeta por ruta más `404.html`. Las rutas de admin quedan afuera a propósito. **Si agregás una ruta pública, sumala a `PRERENDER_ROUTES` o no se genera su HTML** y el sitio vuelve a servir la home en esa URL.
- **URL del backend:** siempre desde `src/lib/backendUrl.ts`. No repitas `import.meta.env.VITE_BACKEND_URL` en otros archivos — esa duplicación ya causó un bug en producción. En dev vale `http://localhost:3001`; en producción `/api` (mismo origen, vía nginx).
- **Animaciones:** conviven dos sistemas.
  - **Lenis + GSAP:** scroll suave con `SmoothScrollProvider` (envuelve la app en `main.tsx`). Los helpers para manejar la instancia están en `src/animations/lenis.ts`, **no** en el provider: ese archivo solo puede exportar el componente o se rompe el Fast Refresh.
  - **Motion (Framer Motion v12):** animaciones de entrada al viewport (`whileInView`, `motion.div`).
- **Estilos:** Tailwind v4 como plugin de Vite. `App.css` define `.title` (Space Grotesk) y las tarjetas sticky; los globales se importan en `index.css`.
- **Íconos:** `lucide-react`.

## Patrones Clave

- Páginas en `src/pages/`, componentes en `src/components/`, cliente HTTP y helpers en `src/lib/`, datos estáticos en `src/data/`.
- `Navbar` y `FooterHome` se reutilizan en todas las páginas. `PageMeta` pone title/canonical/OG por ruta.
- **Assets:** usá el helper `asset()` de `src/utils/asset.ts`, que resuelve las rutas `src/assets/...` contra el mapa que arma Vite. Una ruta suelta en el JSX funciona en dev y **se rompe en el build**.
- Las páginas de servicio cierran con `<FaqSection slug='...' />` antes del CTA final. Ese componente emite el bloque visible y el schema `FAQPage` desde el mismo array de `src/data/serviceFaqs.ts` — Google exige que el texto del schema esté visible en la página, así que **no dupliques el contenido en otro lado**.
- La página de Servicios usa un ref-callback (`addCard`) para juntar nodos para animaciones batch de GSAP, con `useLayoutEffect` atado a `location.pathname` para limpiar al cambiar de ruta.

## Cosas que conviene saber

- `src/pages/adminDashboard.tsx` tiene ~2.400 líneas. Si vas a tocarlo, evaluá extraer la parte que necesites en vez de seguir agregando.
- `src/components/nav.tsx` y `src/components/Layout.tsx` tienen `eslint-disable` puntuales con el motivo escrito al lado. Son deuda consciente: la alternativa que pide la regla rompe otra regla o desacopla el estado de la animación de GSAP.
- Convenciones de nombre inconsistentes: `nav.tsx` y `footerHome.tsx` van en minúscula, el resto en PascalCase; `services.tsx` está en inglés pero su ruta es `/servicios`. Al crear archivos nuevos, PascalCase para componentes.
