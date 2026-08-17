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
  - **Nunca muevas el scroll con `window.scrollTo()`.** Lenis lleva su propio estado (`animatedScroll`/`targetScroll`); moverlo por atrás lo deja desfasado y el primer gesto del usuario rebota de un salto a la posición anterior. Usá `scrollToTop()` o `scrollToEl()` de `animations/lenis.ts`.
  - **Reset de scroll entre rutas:** lo hace un `useEffect` en `Layout.tsx` (React Router no lo trae). Respeta el hash de la URL para no pisar la navegación a un ancla. Si vas a testear esto, ojo: **casi cualquier par de rutas pasa sin el reset**, porque todas las páginas menos la home son `lazy()` y mientras baja el chunk el Suspense renderiza `null` — el body queda en altura 0 y el navegador clampea el scroll a 0 solo. Los casos que fallan de verdad son ir a `/` (único `import` directo en `routes.tsx`) y volver a una ruta con el chunk ya cacheado; son los dos que cubre `e2e/site.spec.ts`.
  - **Motion (Framer Motion v12):** animaciones de entrada al viewport (`whileInView`, `motion.div`).
- **Estilos:** Tailwind v4 como plugin de Vite. `App.css` define `.title` (Space Grotesk) y las tarjetas sticky; los globales se importan en `index.css`.
- **Íconos:** `lucide-react`.

## Patrones Clave

- Páginas en `src/pages/`, componentes en `src/components/`, cliente HTTP y helpers en `src/lib/`, datos estáticos en `src/data/`.
- `Navbar` y `FooterHome` se reutilizan en todas las páginas. `PageMeta` pone title/canonical/OG por ruta.
- **Links de navegación:** salen todos de `src/data/navigation.ts` (`NAV_LINKS`, `FOOTER_LINKS`, `SERVICE_LINKS`, `contactChannels()`, `socialLinks()`). No declares listas de links dentro de `nav.tsx` ni de `footerHome.tsx`: tenían una cada uno y se separaron —el footer duplicaba "Nosotros" bajo la etiqueta "Método" y la navbar tenía tres `href="#"` a páginas legales que no existen. `FOOTER_LINKS` se **deriva** de `NAV_LINKS` filtrando `FOOTER_EXCLUDES`, para que una misma etiqueta no pueda apuntar a rutas distintas según el componente. `BLOG_LINK` está aparte porque cada superficie lo ubica distinto —en la lista de la navbar, y en la columna izquierda del footer, fuera del menú— pero se define una sola vez. Dos reglas:
  - **Un destino interno va con `<Link to>`, nunca con `<a href>`.** Por eso `contactChannels()` solo devuelve destinos externos (`https:`/`mailto:`), y `CtaButton`/`DrawerButton`/`PageHero` reciben `to` (no `href`) para rutas del sitio: con `href` el navegador recarga la app entera en vez de navegar client-side.
- **Los CTA de conversión van a `/contacto`**, que es donde vive el `QualificationWizard`. No los apuntes a `#contacto`: ese ancla existía solo en `home`, `proyectos` y `nosotros`, así que los 21 CTA repartidos por el sitio no hacían nada en las cinco landings de SEO, `/servicios` ni los artículos del blog — y en la home el CTA final estaba *dentro* de `<div id="contacto">`, apuntando a su propia sección. Los tres `id='contacto'` siguen ahí para no romper links viejos a `/#contacto`. Lo cubre `e2e/site.spec.ts` → *"sin anclas rotas en &lt;ruta&gt;"*, que en las 12 rutas públicas exige que todo `a[href^="#"]` apunte a un id existente en esa página.
  - Los links se testean en tres niveles: `src/data/navigation.test.ts` (forma: sin anclas, sin duplicados, sin `href` vacíos); `e2e/site.spec.ts` → *"ningún hipervínculo muerto"*, que recorre el DOM real y exige 200 en cada destino interno (también atrapa la ruta que quedó fuera de `PRERENDER_ROUTES`); y *"ningún link tapado"*, que verifica con `elementFromPoint` que cada link reciba su propio click.
- **Cuidado con las cajas que tapan clicks.** Ya pasó en los dos extremos del sitio, y en ambos el link se veía bien y simplemente no respondía:
  - El wordmark "Quimera" del footer (`30vw`, `leading-[0.8]`) tiene la caja mucho más alta que las letras visibles y se montaba sobre el menú. El solape **escala con el ancho**: 1 link tapado a 1280px, 6 a 2560px.
  - El top bar `<nav>` ocupa todo el ancho en `z-[60]`, por encima del overlay del menú (`z-50`), pero solo el logo y el toggler son interactivos. Su caja vacía se comía los links del overlay, y como el contenido va centrado en `50svh`, el solape **escala con lo bajo de la ventana**: Instagram a 800px de alto, cinco links a 600px.

  Los dos llevan `pointer-events-none` (con `pointer-events-auto` en los controles reales del `<nav>`) — no los saques. Regla general: un contenedor decorativo o de layout que se superpone a contenido interactivo va con `pointer-events-none`, y se prueba **variando el viewport**, porque estos bugs no aparecen en el tamaño en que uno desarrolla. Los cubren en `e2e/site.spec.ts` los tests *"ningún link tapado"* (footer, 4 anchos) y *"ningún link del overlay tapado"* (navbar, 5 alturas).
- Pendiente de diseño: por debajo de ~700px de alto el contenido del overlay del menú no entra en `50svh` — se corta el último item y el bloque roza el logo. Los clicks funcionan; es un tema de que el panel no crece con el contenido.
- **Assets:** usá el helper `asset()` de `src/utils/asset.ts`, que resuelve las rutas `src/assets/...` contra el mapa que arma Vite. Una ruta suelta en el JSX funciona en dev y **se rompe en el build**.
- Las páginas de servicio cierran con `<FaqSection slug='...' />` antes del CTA final. Ese componente emite el bloque visible y el schema `FAQPage` desde el mismo array de `src/data/serviceFaqs.ts` — Google exige que el texto del schema esté visible en la página, así que **no dupliques el contenido en otro lado**.
- La página de Servicios usa un ref-callback (`addCard`) para juntar nodos para animaciones batch de GSAP, con `useLayoutEffect` atado a `location.pathname` para limpiar al cambiar de ruta.

## Cosas que conviene saber

- `src/pages/adminDashboard.tsx` tiene ~2.400 líneas. Si vas a tocarlo, evaluá extraer la parte que necesites en vez de seguir agregando.
- `src/components/nav.tsx` y `src/components/Layout.tsx` tienen `eslint-disable` puntuales con el motivo escrito al lado. Son deuda consciente: la alternativa que pide la regla rompe otra regla o desacopla el estado de la animación de GSAP.
- Convenciones de nombre inconsistentes: `nav.tsx` y `footerHome.tsx` van en minúscula, el resto en PascalCase; `services.tsx` está en inglés pero su ruta es `/servicios`. Al crear archivos nuevos, PascalCase para componentes.

## graphify

This project has a graphify knowledge graph at .graphify/.

> `.graphify/` is gitignored on purpose (regenerable, several MB, and
> graphify's own rules below forbid committing `cache/`) — so on a fresh
> clone `.graphify/graph.json` won't exist yet. If a rule below needs it and
> it's missing, run `/graphify` (or `graphify`) to build it first instead of
> assuming it's stale or broken.

Rules:
- For codebase or architecture questions, when `.graphify/graph.json` exists, first run `graphify query "<question>"` (or `graphify path "<A>" "<B>"` / `graphify explain "<concept>"`); these return a scoped subgraph, usually much smaller than `GRAPH_REPORT.md` or raw grep output
- If .graphify/wiki/index.md exists, navigate it instead of reading raw files
- If .graphify/graph.json is missing but graphify-out/graph.json exists, run `graphify migrate-state --dry-run` first; if tracked legacy artifacts are reported, ask before using the recommended `git mv -f graphify-out .graphify` and commit message
- If .graphify/needs_update exists or .graphify/branch.json has stale=true, warn before relying on semantic results and run /graphify . --update when appropriate
- Before proposing or committing .graphify artifacts, run `graphify portable-check .graphify`; commit-safe graph artifacts must use repo-relative paths, and never commit .graphify/branch.json, .graphify/worktree.json, .graphify/needs_update, or .graphify/cache/. If a repo already tracks any of them, first add them to .gitignore, then propose `git rm --cached .graphify/branch.json .graphify/worktree.json .graphify/needs_update` and `git rm -r --cached .graphify/cache`; never mutate git state without asking
- Before deep graph traversal, prefer `graphify summary --graph .graphify/graph.json` for compact first-hop orientation
- For review impact on changed files, use `graphify review-delta --graph .graphify/graph.json` instead of generic traversal
- Read `.graphify/GRAPH_REPORT.md` only for broad architecture review or when `query` / `path` / `explain` do not surface enough context
- After modifying code files in this session, run `npx graphify hook-rebuild` to keep the graph current
