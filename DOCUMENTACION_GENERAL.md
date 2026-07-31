# Quimera Group — Documentación general del proyecto

> Generado el 2026-07-31 a partir del estado real del código en ambos repositorios (verificado, no transcrito de memoria). Pensado como insumo para armar documentación formal — arquitectura, decisión, y por qué de cada cosa.

## Resumen ejecutivo

Quimera Group es una agencia de marketing/tecnología con sede en **Bolivia** (Santa Cruz). El producto es un sitio web (`https://groupquimera.com.bo`) con tres capas:

1. **Sitio público** — home, 5 landings de servicio orientadas a SEO, proyectos, nosotros, contacto, blog.
2. **Blog administrable** — artículos gestionados desde un panel; el front tiene fallback estático si la API no responde.
3. **Panel admin** (`/admin`) — login JWT; administra blog, proyectos, leads/CRM, analítica y configuración del sitio. Incluye un copiloto de voz para redactar contenido.

El sitio son **dos repositorios separados** que se despliegan juntos en el mismo VPS, detrás del mismo dominio:

| Repo | Rol | Stack |
|---|---|---|
| `quimera-group` | Frontend público + panel admin | React 19, TypeScript, Vite 7, Tailwind v4, React Router v7 |
| `quimera-group-api` | Backend | NestJS 11, TypeORM + Postgres (Supabase), WebSocket |

El frontend **no lleva ninguna API key**: Groq (LLM), Deepgram (voz) y Resend (email) viven server-side en la API. El navegador solo habla con el backend.

---

## 1. Frontend (`quimera-group`)

### 1.1 Stack y comandos

- **Dev:** `npm run dev`
- **Build:** `npm run build` → `tsc -b` + build de cliente + build SSR + `scripts/prerender.mjs`
- **Build rápido sin pre-render:** `npm run build:spa`
- **Lint:** `npm run lint` — 0 errores, CI lo bloquea
- **Tests:** `npm test` (Vitest, 6 tests)
- **Preview:** `npm run preview` — ⚠️ **no refleja producción**: hace SPA fallback (sin barra final devuelve la home en todas las rutas, da 200 en URLs inexistentes). Producción usa nginx con `try_files $uri $uri/ =404`.

### 1.2 Rutas (18 total)

Definidas en `src/router/routes.tsx` (compartido entre cliente y SSR); `src/router/router.tsx` arma el `createBrowserRouter`.

**12 públicas:** `/`, `/servicios`, `/proyectos`, `/nosotros`, `/contacto`, `/diseno-web`, `/publicidad`, `/redes-sociales`, `/automatizacion-ia`, `/branding`, `/blog`, `/blog/:slug`

**3 redirects** de URLs viejas en inglés: `/services` → `/servicios`, `/projects` → `/proyectos`, `/contact` → `/contacto`

**1 catch-all:** `*` → 404

**2 admin:** `/admin/login`, `/admin`

### 1.3 Pre-render

`PRERENDER_ROUTES` (en `routes.tsx`) lista las rutas que `scripts/prerender.mjs` convierte a HTML estático — una carpeta por ruta + `404.html`. Las rutas de admin quedan afuera a propósito.

**Regla operativa:** toda ruta pública nueva tiene que sumarse a `PRERENDER_ROUTES`, o no se genera su HTML y el sitio vuelve a servir la home en esa URL (bug de SEO que ya ocurrió una vez en este proyecto).

### 1.4 La URL del backend

Única fuente: `src/lib/backendUrl.ts`. **No repetir** `import.meta.env.VITE_BACKEND_URL` en otros archivos — esa duplicación en 4 archivos distintos ya causó un bug en producción (ver §5, changelog).

- Dev: `http://localhost:3001` (vía `.env.local`)
- Producción: `/api` (vía `.env.production`, commiteado) — mismo origen, servido por nginx, sin CORS

La derivación de la URL del WebSocket de voz (`toVoiceWsUrl`) usa `new URL()` contra `window.location.origin` en vez de un `replace()` de texto, porque un valor relativo (`/api`) no tiene esquema que reemplazar.

### 1.5 Animaciones

Conviven dos sistemas:
- **Lenis + GSAP** — scroll suave vía `SmoothScrollProvider` (envuelve la app en `main.tsx`). Los helpers (`stopLenis`, `startLenis`, `scrollToEl`) viven en `src/animations/lenis.ts`, **no** en el provider — ese archivo solo puede exportar el componente o se rompe el Fast Refresh de Vite.
- **Motion (Framer Motion v12)** — animaciones de entrada al viewport (`whileInView`, `motion.div`).

### 1.6 SEO — FAQ y schema estructurado

`src/data/serviceFaqs.ts` es la fuente única de verdad para las FAQ de las 6 páginas de servicio (26 preguntas). `<FaqSection slug='...' />` renderiza el bloque visible **y** el schema `FAQPage` desde el mismo array — Google exige que el texto del schema esté visible en la página, así que el contenido no se duplica en otro lado. `SERVICE_ROUTES` mapea cada slug a su ruta real (el slug no siempre coincide con la URL: el hub se llama `agencia-de-marketing-digital` pero vive en `/servicios`).

Cada página también lleva `PageMeta` (title/canonical/OG) e `index.html` trae JSON-LD de `Organization` y `LocalBusiness`.

### 1.7 Estructura de carpetas

```
src/
  pages/        páginas-ruta (adminDashboard.tsx ~2400 líneas, la más grande)
  components/   componentes compartidos
  lib/          cliente HTTP (blogApi.ts, backendUrl.ts), siteConfig
  hooks/        useVoiceAgent.ts (WebSocket + estado del chatbot)
  data/         datos estáticos (blog.ts fallback, projects.ts, serviceFaqs.ts)
  router/       routes.tsx (compartido) + router.tsx (cliente)
  animations/   lenis.ts, SmoothScrollProvider.tsx
  utils/        asset.ts (resuelve rutas de src/assets/ contra el mapa de Vite), markdown.ts
scripts/        prerender.mjs, images-to-webp.mjs, optimize-videos.mjs, build-og-image.mjs
```

`Navbar` y `FooterHome` se reutilizan en todas las páginas públicas.

**Assets:** usar el helper `asset()` — una ruta suelta a `src/assets/...` en el JSX funciona en dev y se rompe en el build.

### 1.8 Convenciones inconsistentes (conocidas, no arregladas)

- `nav.tsx` y `footerHome.tsx` en minúscula; el resto de componentes en PascalCase.
- `services.tsx` en inglés pero su ruta es `/servicios`.
- Dos `eslint-disable` puntuales con motivo documentado al lado (`nav.tsx`, `Layout.tsx`) — deuda consciente: la alternativa que pide la regla rompe otra regla o desacopla el estado de la animación de GSAP.

### 1.9 Código muerto conocido

- `FlowingMenu.tsx` — no lo usa nadie; `FlowingMenuRow.tsx` es el que sí se renderiza en la home. (`FlowingMenu.css` sí se usa, lo importa `FlowingMenuRow`.)

---

## 2. Backend (`quimera-group-api`)

### 2.1 Stack y comandos

- **Dev:** `npm run start:dev`
- **Build:** `npm run build` (`nest build`)
- **Typecheck:** `npm run typecheck`
- **Lint (verifica, no modifica):** `npm run lint:check` — el script `lint` corre con `--fix` y no sirve para CI
- **Tests:** `npm test` (Jest, 15 tests en 2 suites)

### 2.2 Módulos (9)

`analytics`, `auth`, `blog`, `bookings`, `config`, `crm`, `leads`, `projects`, `voice` — cada uno con su controller/module/service/entity.

**Por qué `leads/` y `crm/` están separados:** `leads/` es la captura pública (valida y notifica por email); `crm/` es el lado admin (persistencia y listado). `persist-lead.ts` es el escritor best-effort compartido por `leads` y `bookings` — si la DB está caída, la captura del lead sigue funcionando igual (solo se pierde la persistencia, no la notificación).

### 2.3 Endpoints (30 total)

| Controller | Método + ruta |
|---|---|
| `AppController` | `GET /`, `GET /health` |
| `AuthController` | `POST /auth/login`, `GET /auth/me` |
| `BlogController` (público) | `GET /blog`, `GET /blog/:slug` |
| `AdminBlogController` | `GET /admin/blog`, `GET /admin/blog/:id`, `POST /admin/blog`, `PATCH /admin/blog/:id`, `DELETE /admin/blog/:id`, `POST /admin/blog/upload`, `POST /admin/blog/generate` |
| `LeadsController` (público) | `POST /leads` |
| `LeadsAdminController` | `GET /admin/leads`, `GET /admin/leads/stats`, `PATCH /admin/leads/:id`, `DELETE /admin/leads/:id` |
| `BookingsController` | `GET /bookings/availability`, `POST /bookings` |
| `ProjectsController` (público) | `GET /projects` |
| `AdminProjectsController` | `GET /admin/projects`, `GET /admin/projects/:id`, `POST /admin/projects`, `PATCH /admin/projects/:id`, `DELETE /admin/projects/:id`, `POST /admin/projects/upload` |
| `SiteConfigController` (público) | `GET /config` |
| `AdminSiteConfigController` | `GET /admin/config`, `PATCH /admin/config` |
| `AnalyticsController` (público) | `POST /analytics/track` |
| `AdminAnalyticsController` | `GET /admin/analytics` |
| `VoiceController` | `POST /voice/session` |
| `VoiceGateway` | `WS /voice/stream` |

Todos los `admin/*` están detrás de `AuthGuard` (JWT).

### 2.4 Autenticación

Un solo admin (`ADMIN_EMAIL` / `ADMIN_PASSWORD` en `.env`), sin tabla de usuarios. `AuthService.login`:
- Normaliza email (trim + lowercase) pero **no** la contraseña — a propósito, para no reducir el espacio de búsqueda.
- Compara con `timingSafeEqual` (constante en tiempo) y chequea longitud antes, porque `timingSafeEqual` explota si los buffers difieren en tamaño.
- Si faltan `ADMIN_EMAIL`/`ADMIN_PASSWORD` en el `.env`, rechaza — nunca deja pasar por `'' === ''`.

Cubierto por `src/auth/auth.service.spec.ts` (7 tests).

### 2.5 Relay de voz

El navegador se conecta a `WS /voice/stream` (este backend), que abre su propia conexión a Deepgram e inyecta las keys (Deepgram, Groq) server-side — nunca llegan al cliente. Dos modos: bot público (según la página) y copiloto admin (exige JWT válido).

`voice.gateway.ts`: los listeners del cliente se registran **antes** de cualquier `await`, porque el browser manda el mensaje `init` apenas abre el WS — si se esperara ahí el token de Deepgram, ese init llegaría sin listener y se perdería.

### 2.6 Base de datos

TypeORM + Postgres (Supabase, vía `DATABASE_URL`). Si `DATABASE_URL` está vacío, el módulo Blog (y CRM/Projects/SiteConfig/Analytics, que dependen de él) queda deshabilitado — el resto de la API sigue funcionando.

**`DB_SYNC`** controla el `synchronize` de TypeORM (crear/alterar tablas solas). Viene en `false` por defecto en `.env.example` — con `true` en producción, TypeORM puede alterar el esquema ante cualquier cambio de entidad y borrar una columna con datos. En desarrollo se puede poner `true` para que las tablas se creen solas la primera vez.

`slugify()` (en `BlogService`) define las URLs públicas del blog — normaliza tildes/ñ, colapsa signos, corta a 80 caracteres. Cubierto por `src/blog/blog.service.spec.ts` (8 tests).

### 2.7 Validación de entrada

**No hay `class-validator` ni `ValidationPipe` global.** Los `@Body() body: LeadPayload` son tipos solo de compilación. En la práctica, `leads` y `bookings` validan a mano (regex de email, longitudes, formato de fecha, conflictos de horario) y `analytics` hace clamping defensivo (`.slice(0, 512)`). No es un agujero activo hoy, pero es una brecha de robustez para el próximo endpoint que se agregue sin acordarse.

### 2.8 Seguridad

- `helmet` con CSP desactivado (API JSON pura) y `crossOriginResourcePolicy: cross-origin` (para que el front en otro origen pueda cargar `/uploads`).
- CORS: en dev acepta cualquier `localhost`; en producción exige que el origen esté en `ALLOWED_ORIGINS`.
- Rate limiting global (120 req/min por IP) + `@Throttle` puntual en login, leads, bookings, voice.
- `NODE_ENV=production` exige `JWT_SECRET` de al menos 32 caracteres o no arranca.

---

## 3. Cómo se conectan front y back

nginx sirve la API bajo `/api` del **mismo dominio** que el sitio estático — así el navegador nunca dispara CORS, y una variable mal configurada no puede romper el sitio en producción (a diferencia de un subdominio aparte).

```
location /api/                 → proxy_pass http://127.0.0.1:3001/
location = /api/admin/projects/upload → mismo proxy, pero con client_max_body_size 70m
location /api/uploads/         → proxy_pass http://127.0.0.1:3001/uploads/ (cacheable, hash en el nombre)
```

El bloque general vive en `client_max_body_size 12m` (cubre las portadas del blog, ≤8 MB). El endpoint de subida de proyectos tiene su **propio bloque `location =`** con 70 MB, porque acepta videos hasta 64 MB — antes estaba todo bajo el límite general de 10 MB y cualquier video subido desde el panel devolvía 413 sin llegar nunca a la API (arreglado, ver changelog).

---

## 4. Variables de entorno

### Frontend (`.env.local` en dev, `.env.production` commiteado)

| Variable | Dev | Producción |
|---|---|---|
| `VITE_BACKEND_URL` | `http://localhost:3001` | `/api` |
| `VITE_ENABLE_CHAT` | `true` | `true` |

### Backend (`.env`, nunca commiteado)

| Variable | Notas |
|---|---|
| `NODE_ENV` | `production` endurece: exige `JWT_SECRET` ≥32 chars, cierra CORS a localhost |
| `DEEPGRAM_API_KEY`, `DEEPGRAM_PROJECT_ID` | voz |
| `GROQ_API_KEY` | LLM del chatbot (Llama 3.3 70B) |
| `RESEND_API_KEY`, `LEAD_NOTIFICATION_EMAIL`, `LEAD_FROM_EMAIL` | email de leads |
| `ALLOWED_ORIGINS` | CORS + WS de voz; vacío = permite todo (solo dev) |
| `GOOGLE_SERVICE_ACCOUNT_FILE`, `GOOGLE_CALENDAR_ID`, `MEETING_LINK` | agendamiento de llamadas |
| `DATABASE_URL`, `DB_SSL`, `DB_SYNC` | Postgres — sin `DATABASE_URL` el módulo Blog se deshabilita |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET` | auth del panel |
| `TAVILY_API_KEY` | búsqueda web opcional para el copiloto de blog |

---

## 5. Historial de cambios de esta sesión (changelog técnico)

Todo commiteado en la rama `chore/infra-ci-y-calidad` de ambos repos (no pusheada aún).

**Frontend:**
1. `fix(build)` — el build de producción horneaba `localhost:3001` en el JS (Vite carga `.env.local` en todos los modos, incluido `npm run build`). Se creó `.env.production` y se centralizó la URL en `src/lib/backendUrl.ts` (antes duplicada en 4 archivos).
2. `chore(lint)` — 10 errores de correctitud de React a 0 (no de estilo): `useSyncExternalStore` en `CustomCursor`, estado derivado en `ChatBubble`, separación de `lenis.ts`/`SmoothScrollProvider.tsx`, tipos reales en `RotatingText`.
3. `ci` — workflow con lint + tests + build + 2 guardas (URL de dev colada en el bundle, pre-render incompleto).
4. `chore` — `.gitattributes` fijando LF (sin churn, el índice ya guardaba LF).
5. `feat(seo)` — `FaqSection`/`serviceFaqs.ts` existían pero nadie los importaba; ahora las 6 páginas de servicio los usan. De paso se corrigió el `@id` del schema `FAQPage`, que apuntaba a una URL inexistente.
6. `docs` — `CLAUDE.md` actualizado (decía "2 rutas", hay 18; no mencionaba blog/admin/pre-render/tests).
7. `test(e2e)` — Playwright instalado (`e2e/`, `playwright.config.ts`), corriendo contra el build de producción real (build + `e2e/nginx-sim.mjs`, que simula el `try_files`/proxy `/api` de nginx, con la API real detrás — no contra `npm run dev` ni `vite preview`, que esconden justo los bugs de ruteo que importa cazar). Encontró dos bugs reales:
   - **`/admin` y `/admin/login` daban 404 en un hit directo** (F5, deep link, marcador): esas rutas no están en `PRERENDER_ROUTES` a propósito, así que nunca existe un `dist/admin/index.html`, y el `location /` general (`try_files ... =404`) no tenía fallback. Arreglado con un `location = /admin` + `location /admin/` aparte en `nginx.conf.example`, con `try_files ... /index.html`. Deliberadamente **no** `location /admin` a secas: por prefijo de string hubiera tragado también una futura `/administracion-de-algo`.
   - **`/servicios` pierde uno de sus dos `<video autoPlay preload="metadata">` simultáneos** (`net::ERR_ABORTED`), reproducible 5/5 veces en dos servidores estáticos distintos. Causa exacta sin determinar (posible contención de recursos del navegador entre los dos `<video>`) — pendiente, no arreglado.
   - Se investigó y se descartó como bug del sitio: varias páginas con un solo video marcaban el mismo error de forma intermitente, pero era ruido del simulador de prueba (sin soporte de `Range`, con lectura de archivo bloqueante) — corregido en `e2e/nginx-sim.mjs`, que además se endureció (bind solo a `127.0.0.1`, sin path traversal) al revisarlo.

**Backend:**
1. `chore(lint)` — 59 errores a 0 (55 de formato, verificado por AST que no cambió lógica; 4 reales en `voice.gateway.ts`).
2. `test` — se agregaron 15 tests (antes 0): `auth.service.spec.ts` (7) y `blog.service.spec.ts` (8).
3. `ci` — workflow con typecheck + lint + build + tests.
4. `chore(deploy)` — `.env.example` traía `DB_SYNC=true` (footgun: el propio README manda a copiarlo tal cual al VPS); se corrigió a `false`. `.gitattributes` agregado.
5. `fix(deploy)` — `client_max_body_size` del nginx cortaba en 10 MB las subidas de video (el endpoint acepta 64 MB). Se agregó un bloque `location =` aparte con 70 MB solo para ese endpoint.

Además: se borraron 2 ramas ya fusionadas (`chore/rediseno-y-optimizacion` en front, `chore/admin-y-seguridad` en API).

---

## 6. Estado de calidad

| | Frontend | Backend |
|---|---|---|
| Lint | 0 errores (era 10) | 0 errores (era 59) |
| Tests | 6 (era 0) | 15 (era 0) |
| E2E (Playwright) | 18 casos (recorre rutas públicas + admin, no en CI — necesita build + API real levantados a mano) | — |
| Build | OK | OK |
| CI | lint+test+build+2 guardas, todo bloqueante | typecheck+lint+build+test, todo bloqueante |

---

## 7. Pendientes conocidos (no resueltos)

En orden de impacto:

1. **Documentación del backend desactualizada.** `README.md` y `PROYECTO.md` de `quimera-group-api` describen la API como si solo hiciera voz + leads + agendamiento — no mencionan `blog`, `admin`, `JWT` ni `analytics`. Documentan 4 endpoints de 30.
2. **`DOCUMENTACION.md` del frontend desactualizado** (519 líneas, sin mencionar blog/admin/pre-render/Lighthouse).
3. **`adminDashboard.tsx` tiene ~2400 líneas** — evaluar extraer secciones antes de seguir agregando.
4. **Sin `class-validator`** en la API (ver §2.7).
5. **Código muerto:** `FlowingMenu.tsx` en el frontend.
6. **`/servicios` pierde uno de sus dos videos autoplay** (`net::ERR_ABORTED`, ver §5 punto 7 del changelog) — reproducible, causa exacta sin determinar.
7. **`typeorm@1.1.0`** es un salto de major muy reciente (la línea histórica es 0.3.x) — vale la pena vigilarlo, aunque se verificó que es el paquete legítimo.
8. Ramas `chore/infra-ci-y-calidad` de ambos repos **no están pusheadas** todavía.
