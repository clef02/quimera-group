# Documentación de la Web — Quimera Group

Documentación técnica completa del **frontend** del sitio de Quimera Group:
estructura, páginas, componentes, sistema de diseño, animaciones, datos, SEO y
configuración.

> Para la guía de **despliegue** (frontend + backend NestJS, variables del
> servidor, checklist de producción) ver [PROYECTO.md](PROYECTO.md).
> Para las instrucciones de Claude Code ver [CLAUDE.md](CLAUDE.md).

---

## 1. Resumen

Quimera Group es una **agencia boliviana de marketing y tecnología**. El sitio
es una **SPA en React 19** que presenta sus servicios, portfolio, equipo y
contacto, con un fuerte énfasis en animación y dirección de arte. Incluye un
**chatbot de voz** ("Quimera AI") embebido como widget en todas las páginas.

- **Idioma:** español (es-BO)
- **Mercado:** Bolivia + LATAM
- **Dominio de producción:** `https://groupquimera.com.bo`
- **Tipo:** Single Page Application (requiere rewrite de todas las rutas a `index.html`)

---

## 2. Stack tecnológico

| Categoría | Tecnología | Versión |
|---|---|---|
| UI | React + React DOM | 19.2 |
| Lenguaje | TypeScript | ~5.9 |
| Build / dev | Vite | 7.2 |
| Estilos | Tailwind CSS v4 (plugin de Vite) | 4.1 |
| Enrutamiento | React Router | 7.13 |
| Animación (scroll) | GSAP + ScrollTrigger + `@gsap/react` | 3.14 |
| Scroll suave | Lenis | 1.3 |
| Animación (entrada/UI) | Motion (Framer Motion v12) | 12.31 |
| Íconos | lucide-react | 0.563 |
| Optimización de imágenes (build) | vite-plugin-image-optimizer + sharp + svgo | — |

**Scripts** (`package.json`):

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Vite, `http://localhost:5173`) |
| `npm run build` | `tsc -b && vite build` → genera `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run lint` | Ejecuta ESLint |

---

## 3. Estructura del proyecto

```
quimera-group/
├── index.html                  # HTML raíz + meta tags fallback (crawlers sin JS)
├── vite.config.ts              # Plugins: react, tailwind, image-optimizer
├── vercel.json                 # Redirects ES + rewrite SPA a index.html
├── tsconfig*.json              # Config TypeScript (app / node / root)
├── eslint.config.js            # Config ESLint
├── .env.example                # Plantilla de variables de entorno
├── CLAUDE.md / PROYECTO.md      # Docs de proyecto y despliegue
└── src/
    ├── main.tsx                # Punto de montaje + SmoothScrollProvider
    ├── App.tsx                 # CustomCursor + RouterProvider
    ├── App.css                 # Fuente .title, grain, marquees, sticky cards
    ├── index.css               # Import de Tailwind / estilos globales
    ├── router/
    │   └── router.tsx          # Definición de rutas (createBrowserRouter)
    ├── pages/
    │   ├── home.tsx            # "/"
    │   ├── services.tsx       # "/servicios"
    │   ├── proyectos.tsx      # "/proyectos"
    │   ├── nosotros.tsx       # "/nosotros"
    │   ├── contacto.tsx       # "/contacto"
    │   └── notFound.tsx       # 404 / errorElement
    ├── components/
    │   ├── Layout.tsx          # Outlet + loaders + ChatWidget
    │   ├── nav.tsx             # Navbar + menú overlay animado
    │   ├── footerHome.tsx      # Footer global
    │   ├── PageHero.tsx        # Hero reutilizable (Servicios / Nosotros)
    │   ├── PageMeta.tsx        # SEO por página (title, OG, canonical)
    │   ├── ProjectSheet.tsx    # Bottom-sheet de detalle de proyecto
    │   ├── QualificationWizard.tsx  # Formulario de calificación de leads
    │   ├── SchedulePicker.tsx  # Calendario de agendamiento (Calendly-style)
    │   ├── IntroLoader.tsx     # Preloader de la primera carga
    │   ├── PageTransitionLoader.tsx # Transición entre rutas
    │   ├── CustomCursor.tsx    # Cursor personalizado (desktop)
    │   ├── CountUp.tsx         # Contador animado de números
    │   ├── RotatingText.tsx    # Texto rotativo del hero (+ .css)
    │   ├── FlowingMenuRow.tsx  # Fila con marquee al hover (+ FlowingMenu.css)
    │   └── ChatWidget/
    │       ├── ChatWidget.tsx  # Orquestador del widget (flag VITE_ENABLE_CHAT)
    │       ├── ChatBubble.tsx  # Burbuja flotante + teaser
    │       ├── ChatPanel.tsx   # Modal del bot (orb + transcript)
    │       └── LeadForm.tsx    # Formulario de captura dentro del bot
    ├── hooks/
    │   └── useVoiceAgent.ts    # Lógica del cliente de voz (WebSocket + audio)
    ├── animations/
    │   └── SmoothScrollProvider.tsx # Lenis + GSAP ticker (start/stopLenis)
    ├── data/
    │   └── projects.ts         # Portfolio + galería de anuncios + categorías
    ├── utils/
    │   └── asset.ts            # Resolución de assets vía import.meta.glob
    └── assets/                 # Imágenes, videos, logos, fuentes
```

### Carpetas de `src/assets/`

- **`logos/`** — logos de clientes (marquee de social proof en Home).
- **`webs/`** — capturas de proyectos web (subcarpeta por proyecto).
- **`automatizaciones/`** — mockups de chatbots / automatizaciones IA.
- **`branding/`** — portadas y galerías de proyectos de identidad de marca.
- **`contenido/`** — videos de producción audiovisual (`.mp4`).
- **`anuncios/`** — galería de creativos publicitarios (`.jpeg`/`.png`).
- Raíz de assets: `quimera.png`, `quimeraiz.png`, `ttecnologico.mp4`,
  imágenes de servicios (`web.jpg`, `ads.jpg`, `redes.jpg`, etc.) y videos
  (`web-kristel.mp4`, `ia - kristel.mp4`).

---

## 4. Sistema de diseño

### Paleta

| Token | Valor | Uso |
|---|---|---|
| Verde marca | `#83C400` | Acentos, CTAs, dots, hovers |
| Verde claro | `#a8e635` / `#cdf76b` | Highlights del orb del bot |
| Negro base | `#050505` | Fondo principal |
| Negros de sección | `#0a0a0a`, `#0d1a0a`, `#0a1205`, `#08120a`… | Transición de fondo por scroll en Home |
| Crema | `#F2EDE0` | Texto sobre verde (loaders) |
| Claro de sheet | `#f4f4f3` / `#0a0a0a` | Fondo/texto del ProjectSheet |

### Tipografía

- **`Bebas Neue`** (importada desde Google Fonts en `App.css`) — clase `.title`,
  usada en todos los títulos en mayúsculas. También existe `.hero-title`.
- Cuerpo de texto: stack `sans-serif` por defecto de Tailwind.
- Loaders usan fuente **monoespaciada** del sistema.

### Lenguaje visual

- Fondo oscuro con **glows verdes** ambientales (círculos `blur-[180px]`).
- Textura **grain** global (`.grain::before`, ruido SVG con `opacity: 0.08`).
- Títulos gigantes responsivos con `clamp()` y `leading` muy ajustado.
- "Eyebrows": dot verde + label en mayúsculas con `tracking` amplio.
- Marquees horizontales (`.scroll-left` / `.scroll-right`, animación 60s).
- CTAs tipo "pill" con ícono circular que invierte colores al hover.
- **Cursor personalizado** en desktop (oculta el cursor nativo vía `cursor: none`).

---

## 5. Enrutamiento

Definido en [src/router/router.tsx](src/router/router.tsx) con
`createBrowserRouter`. Todas las rutas cuelgan de un `<Layout />` con
`errorElement` → `NotFoundPage`.

| Path | Componente | Carga |
|---|---|---|
| `/` | `HomePage` | Eager |
| `/servicios` | `ServicesPage` | Lazy (`Suspense`) |
| `/proyectos` | `ProyectosPage` | Lazy |
| `/nosotros` | `NosotrosPage` | Lazy |
| `/contacto` | `ContactoPage` | Lazy |
| `/services` → `/servicios` | `<Navigate replace>` | Redirect JS |
| `/projects` → `/proyectos` | `<Navigate replace>` | Redirect JS |
| `/contact` → `/contacto` | `<Navigate replace>` | Redirect JS |
| `*` (catch-all) | `NotFoundPage` | — |

> Los redirects en inglés cubren la navegación JS; el **301 real** lo hace
> Vercel vía [vercel.json](vercel.json). Las páginas internas usan rutas en
> español; sus secciones de contacto enlazan a `#contacto` (ancla en la misma página).

---

## 6. Arquitectura global

### Montaje (`main.tsx` → `App.tsx` → `Layout.tsx`)

```
main.tsx
└── <SmoothScrollProvider>        (Lenis + GSAP ticker)
    └── App.tsx
        ├── <CustomCursor />       (cursor verde en desktop)
        └── <RouterProvider>
            └── <Layout>           (por ruta)
                ├── IntroLoader | PageTransitionLoader   (según primera carga vs navegación)
                ├── fade-blur fijo inferior (global)
                ├── <Outlet />     (la página actual)
                └── <ChatWidget /> (bot de voz, si está habilitado)
```

- **`SmoothScrollProvider`** ([src/animations/SmoothScrollProvider.tsx](src/animations/SmoothScrollProvider.tsx)):
  instancia única de Lenis (scroll suave) integrada con el `ticker` de GSAP y
  `ScrollTrigger.update`. Expone `stopLenis()` / `startLenis()` para pausar el
  scroll global al abrir modales (ProjectSheet, etc.).
- **`Layout`** ([src/components/Layout.tsx](src/components/Layout.tsx)):
  decide entre `IntroLoader` (primera carga del sitio) y `PageTransitionLoader`
  (navegaciones posteriores) usando un `useRef`. Renderiza el `Outlet`, un
  degradado blur fijo al pie y el `ChatWidget` global.

---

## 7. Páginas

### 7.1 Home — [src/pages/home.tsx](src/pages/home.tsx) · `/`

La página más compleja. Fondo que **cambia de color por scroll** (GSAP
ScrollTrigger interpola `backgroundColor` entre los tonos de `sectionColors`).
Secciones, en orden:

1. **Hero** (sticky, `h-screen`): texto "QUIMERA" gigante de fondo, imagen de la
   quimera con **parallax de mouse**, headline con `RotatingText`
   (*convierte / escala / vende / automatiza*), value prop y CTA "Agendá una
   llamada gratuita". Animación de entrada con timeline GSAP.
2. **Social proof**: statement "+100 empresas confían en nosotros" + **marquee
   de logos** de clientes (cargados con `import.meta.glob` de `assets/logos/`).
3. **Proyectos destacados**: título "PROYECTOS" revelado letra por letra; grid de
   4 proyectos (uno por categoría) que abren el `ProjectSheet`; CTA "Ver todos
   los proyectos" → `/proyectos`.
4. **Servicios**: 5 servicios con efecto `FlowingMenuRow` (marquee verde al hover).
5. **CTA mid-page**: "¿Listo para construir un sistema que escale?".
6. **Método** (sección pin/sticky): columna izquierda sticky + timeline de 4 pasos
   (*Descubrir, Diseñar, Construir, Escalar*) con íconos lucide.
7. **Problema → Solución**: tres líneas problema/solución con micro-imágenes.
8. **Impacto / Números**: 4 stats con `CountUp` (+100 Proyectos, 98% Satisfacción,
   +50 Marcas, +100% Crecimiento).
9. **CTA final** (`#contacto`): video de fondo `ttecnologico.mp4` + "Haz que el
   tuyo cobre vida".
10. **Footer** + `ProjectSheet` (overlay del proyecto seleccionado).

### 7.2 Servicios — [src/pages/services.tsx](src/pages/services.tsx) · `/servicios`

- **Hero** vía `PageHero` (ghost text "SERVICIOS", video de stack, marquee).
- **El problema**: 4 cards (Marketing sin dirección, Tecnología desconectada,
  Equipos saturados, Procesos manuales).
- **Marquee gigante** scroll-driven (palabras con `WebkitTextStroke` alternado).
- **La solución — 5 servicios** (bloques alternados con número gigante parallax):
  1. Desarrollo Web (con video + lightbox)
  2. Publicidad Digital (Google · Meta · TikTok)
  3. Gestión de Contenido y Redes
  4. Automatización con IA (con video + lightbox)
  5. Identidad de Marca
  Cada uno con beneficio, descripción y lista de entregables (`deliverables`).
- **CTA mid-page** + **El proceso** (timeline horizontal de 4 estaciones:
  Diagnóstico, Estrategia, Construcción, Escalamiento).
- **CTA final** con video + **Lightbox** de video (cierra con Escape / click).

### 7.3 Proyectos — [src/pages/proyectos.tsx](src/pages/proyectos.tsx) · `/proyectos`

- **Header** con título "Proyectos." + **filtros (pills)** por categoría.
- **Grid filtrable**: lee de `data/projects.ts`. La categoría **"Anuncios"** muestra
  una galería de imágenes (`adsGallery`) con **lightbox**; el resto muestra cards
  de proyecto (imagen o video) que abren el `ProjectSheet`.
- Los videos del grid se **pausan** mientras el sheet está abierto.
- **CTA final** con video + Footer.

### 7.4 Nosotros — [src/pages/nosotros.tsx](src/pages/nosotros.tsx) · `/nosotros`

- **Hero** vía `PageHero` (ghost "NOSOTROS").
- **El equipo**: 6 integrantes con avatar de iniciales (datos en el array `equipo`).
- **Manifiesto**: 4 principios (*Resultados no promesas; Sistemas no parches;
  Datos no opiniones; Procesos no improvisación*).
- **Trayectoria / Números**: 4 stats con `CountUp` (5 años, +100 empresas, 6
  equipo, 3 países).
- **CTA final** (`mailto:gerencia@groupquimera.com`) + Footer.

> Los datos del equipo (`equipo`), `principios` y `stats` son arrays locales en el
> propio archivo de la página.

### 7.5 Contacto — [src/pages/contacto.tsx](src/pages/contacto.tsx) · `/contacto`

- **Hero**: "Hablemos del próximo paso." + horario de atención (hora Bolivia).
- **3 métodos de contacto** (cards animadas con GSAP): Agendá una llamada
  (Calendly), WhatsApp (`+591 773 148 90`), Email (`gerencia@groupquimera.com`).
- **Formulario**: `QualificationWizard` (calificación de leads) + imagen Quimera
  con parallax.
- **Qué pasa después**: timeline vertical de 3 pasos (línea verde scroll-driven).
- Footer.

### 7.6 404 — [src/pages/notFound.tsx](src/pages/notFound.tsx)

Página de error con branding. Sirve como **ruta catch-all (`*`)** y como
**`errorElement`** del router (`useRouteError` no rompe si se usa como ruta
normal). Incluye accesos rápidos a todas las secciones.

---

## 8. Componentes compartidos

| Componente | Archivo | Función |
|---|---|---|
| **Navbar** | [nav.tsx](src/components/nav.tsx) | Barra superior + menú overlay full-screen con capas animadas (GSAP), `clipPath`, bloqueo de scroll y cierre automático al cambiar de ruta. Links primarios (Inicio, Servicios, Proyectos, Nosotros, Contacto), secundarios (agendar, WhatsApp, email), redes y legales. |
| **FooterHome** | [footerHome.tsx](src/components/footerHome.tsx) | Footer global: razón social "Quimera Group S.A.", email, menú, redes (Instagram, LinkedIn, Facebook), links legales y marca gigante "Quimera" cortada al pie. |
| **PageHero** | [PageHero.tsx](src/components/PageHero.tsx) | Hero reutilizable y configurable (usado en Servicios y Nosotros). Props: `ghostText`, eyebrows, hasta 3 líneas de título (alternancia blanco/verde), `video` o `floatingImages`, `subtitle`, CTA y `marqueeItems`. Títulos animados letra por letra con Motion. |
| **PageMeta** | [PageMeta.tsx](src/components/PageMeta.tsx) | SEO por página. Aprovecha el **hoisting de metadata de React 19**: emite `<title>`, `description`, canonical, Open Graph y Twitter Card. URL absoluta vía `VITE_SITE_URL` (default `https://groupquimera.com.bo`). |
| **ProjectSheet** | [ProjectSheet.tsx](src/components/ProjectSheet.tsx) | Bottom-sheet a pantalla completa (sube desde abajo) con el detalle del proyecto: hero editorial claro, descripción, link(s) a la web en vivo y galería. Pausa Lenis y bloquea el scroll. Cierra con X o Escape. Define la interfaz `Project`. |
| **CountUp** | [CountUp.tsx](src/components/CountUp.tsx) | Anima un número de 0 a su valor final al entrar en viewport (`IntersectionObserver` + GSAP). Conserva prefijos/sufijos (`+50`, `98%`). Tiene **failsafe** de 6s para no quedar en "0". |
| **RotatingText** | [RotatingText.tsx](src/components/RotatingText.tsx) | Texto que rota entre varias frases con animación stagger por carácter (usado en el hero de Home). API imperativa (`next/previous/jumpTo/reset`). |
| **FlowingMenuRow** | [FlowingMenuRow.tsx](src/components/FlowingMenuRow.tsx) | Fila de menú que revela un **marquee** (texto + imagen) deslizándose desde el borde más cercano al cursor (GSAP). Usado en la sección de servicios de Home. |
| **CustomCursor** | [CustomCursor.tsx](src/components/CustomCursor.tsx) | Cursor verde personalizado (dot + ring + estado "Ver"). Solo se activa en dispositivos con `any-hover: hover` y `any-pointer: fine`. Detecta `[data-cursor="ver"]`, links y botones. |
| **IntroLoader** | [IntroLoader.tsx](src/components/IntroLoader.tsx) | Preloader de la **primera carga**: contador glitch a 100, copy en columnas y revealer verde que escala por pasos; sale con `clipPath`. Soporta modo `fast`. |
| **PageTransitionLoader** | [PageTransitionLoader.tsx](src/components/PageTransitionLoader.tsx) | Transición entre rutas: panel verde con "QUIMERA" + subtítulo de la página, que sube y desaparece. |

---

## 9. Chatbot de voz "Quimera AI"

Widget flotante (esquina inferior derecha) presente en todas las páginas vía el
`Layout`. El visitante **habla por micrófono** y el bot responde por voz,
actuando como vendedor consultivo.

### Componentes

- **[ChatWidget.tsx](src/components/ChatWidget/ChatWidget.tsx)** — orquestador.
  Solo se monta si `VITE_ENABLE_CHAT === 'true'` (si no, retorna `null`). Carga
  el `ChatPanel` de forma **lazy**. Alterna entre `ChatBubble` (cerrado) y
  `ChatPanel` (abierto).
- **[ChatBubble.tsx](src/components/ChatWidget/ChatBubble.tsx)** — burbuja con
  ícono de micrófono, anillos de pulso y un **teaser** ("¿Hablamos un minuto?")
  que reaparece 4s después de cada cambio de ruta.
- **[ChatPanel.tsx](src/components/ChatWidget/ChatPanel.tsx)** — modal del bot:
  **orb reactivo al audio** (blobs animados + halos que escalan con la amplitud),
  estado de la conversación, **transcript** en vivo y badge "Lead capturado".
  Incluye auto-start al abrir, cierre con Escape, auto-scroll y un **auto-recover**
  (reinicia si detecta voz sostenida >7s sin que el backend pase a "listening").
- **[LeadForm.tsx](src/components/ChatWidget/LeadForm.tsx)** — formulario dentro
  del panel (nombre, email, empresa, teléfono, necesidad). Aparece solo cuando el
  bot llama a la función `request_lead_form`.

### Hook de voz — [useVoiceAgent.ts](src/hooks/useVoiceAgent.ts)

Cliente de voz completo. Estados del agente: `idle | connecting | connected |
listening | thinking | speaking | error`.

- Abre un **WebSocket** al **relay del backend** (`/voice/stream`), derivado de
  `VITE_BACKEND_URL` (http→ws). **El navegador nunca se conecta directo a
  Deepgram ni ve API keys.**
- Captura audio del micrófono (`getUserMedia`, mono, 24 kHz), aplica un
  **noise gate** (RMS por debajo del umbral → envía silencio) y lo manda como PCM16.
- Reproduce el audio del bot con un **jitter buffer** (Web Audio API).
- Visualiza amplitudes con `useMotionValue` (sin re-render).
- Maneja mensajes del backend/Deepgram: `UserStartedSpeaking`, `AgentThinking`,
  `AgentStartedSpeaking`, `AgentAudioDone`, `ConversationText`,
  `FunctionCallRequest` (abre el `LeadForm`), `Error`/`Warning`.
- `submitLeadForm` envía el lead a `POST {BACKEND_URL}/leads` y responde la
  función al bot; `cancelLeadForm` informa al bot que el usuario cerró el form.
- `KeepAlive` cada 8s para no perder la conexión en redes con NAT.

> El **system prompt** y el contexto por página viven en el backend NestJS. El
> frontend solo envía `{ type: 'init', page }`. Ver [PROYECTO.md](PROYECTO.md)
> para la arquitectura del relay y los endpoints del backend.

---

## 10. Captura y calificación de leads

### QualificationWizard — [QualificationWizard.tsx](src/components/QualificationWizard.tsx)

Formulario **estilo Typeform** (una pregunta por paso) usado en `/contacto`.
Pasos (con campos condicionales que se omiten según respuestas):

1. **Contacto** (nombre, email, teléfono)
2. **Cómo nos conociste** (Instagram / YouTube / TikTok / Spotify / conocido)
3. **@ de Instagram** *(solo si eligió Instagram)*
4. **@ de TikTok** *(solo si eligió TikTok)*
5. **Describí tu negocio** (textarea)
6. **Timing** (listo ya / próximos meses / futuro sin definir)
7. **Ingresos mensuales** (4 rangos)
8. **Qué te motivó** (textarea)
9. **Compromiso** (sí / no → **descalifica**)
10. **Inversión** (VIP / Premium / Inicial / Semilla → Semilla **descalifica**)
11. **Agendar** (`SchedulePicker`, solo si NO está descalificado)
12. **Revisión** y confirmación

Lógica clave:
- **Descalificación** (`isDisqualified`): si no se compromete o elige inversión
  "Semilla", no se agenda y se redirige a **WhatsApp**.
- **Honeypot** anti-spam (campo `website` oculto): si tiene contenido, finge
  éxito sin enviar.
- **Envío**: `POST {BACKEND_URL}/bookings` (con `AbortController`/timeout 15s).
  Maneja `409` (horario ocupado) y errores con fallback visible a WhatsApp/email.
- Barra de progreso animada y transición horizontal entre pasos (Motion).

### SchedulePicker — [SchedulePicker.tsx](src/components/SchedulePicker.tsx)

Selector de día y hora estilo Calendly (modal vía `createPortal`):
- Calendario a la izquierda (semana inicia lunes, sin fines de semana, hasta 3
  meses adelante), horarios a la derecha.
- Trae turnos libres de `GET {BACKEND_URL}/bookings/availability?date=...` y
  devuelve el `slotStart` (ISO) por `onChange`.
- Todas las fechas en zona horaria **`America/La_Paz`**.

---

## 11. Datos del portfolio — [src/data/projects.ts](src/data/projects.ts)

- **`projects: Project[]`** — todos los proyectos del portfolio. Cada uno con
  `title`, `year`, `category`, `image` y opcionalmente `description`, `url`,
  `links[]`, `gallery[]` o `videos[]`.
- **`categories`** — `['Todos', 'Web', 'Anuncios', 'Contenido', 'Automatización
  con IA', 'Branding']` (pills de filtro en `/proyectos`).
- **`adsGallery: string[]`** — imágenes de la categoría "Anuncios" (galería con
  lightbox).
- **`findProject(title, category)`** — busca por título **+** categoría (algunos
  títulos se repiten entre categorías, ej. "Shiba" en Web y en Contenido).

Los assets se resuelven con `asset('src/assets/...')`. Categorías presentes:
**Web** (Quimera Hosting, Shiba/IKA·LTR, Grupo Givera, Peredo.ai, Bolecuarg,
Natukira, Talento Hub, CAMEBOL, Victlan, Sapien9), **Contenido** (videos),
**Automatización con IA** (Bolivia Fitness, Diamond Art, Meta Miami, Shiba Hogar,
Xiaomi, Quimera AI) y **Branding** (Dudu, Welding, Seremar, etc.).

---

## 12. Utilidades — [src/utils/asset.ts](src/utils/asset.ts)

`asset(path)` resuelve rutas tipo `'src/assets/...'` a la URL final del bundle.
Usa `import.meta.glob` (eager, `?url`) para mapear **todos** los assets en build,
excluyendo los `*.original.*`. Si una ruta no existe, hace `console.warn` y
devuelve el path tal cual (no rompe el render).

---

## 13. Animaciones

Dos sistemas conviven:

1. **GSAP + ScrollTrigger** (scroll-driven): cambio de fondo por sección en Home,
   pin del Método, parallax de números/imágenes, líneas de progreso, marquees
   scroll-driven, animación de las cards de Contacto, loaders y cursor.
   Integrado con **Lenis** (scroll suave) vía el `SmoothScrollProvider`.
2. **Motion / Framer Motion** (entrada en viewport y UI): `whileInView`,
   `AnimatePresence` (sheets, lightboxes, formularios), `useTransform`/
   `useMotionValue` (visualizador del bot), transiciones del wizard.

**Buenas prácticas presentes en el código:** limpieza con `gsap.context().revert()`
y `ScrollTrigger.getAll().forEach(t => t.kill())` en el cleanup de los
`useLayoutEffect`, ligados al ciclo de vida de cada página.

CSS de animación en `App.css`: `.scroll-left`/`.scroll-right` (marquees, 60s),
`.grain` (textura de ruido), `.service-card` (expansión por flex en hover),
clases `.content--sticky*`.

---

## 14. SEO y metadata

- **Por página**: el componente `PageMeta` emite title, description, canonical,
  Open Graph y Twitter Card (React 19 los sube al `<head>` automáticamente).
- **Fallback estático** en [index.html](index.html) para crawlers sin JS;
  React 19 los sobreescribe al hidratar.
- `lang="es"`, `og:locale = es_BO`, imagen OG `/og-image.png` (1200×630).
- Canonical y `og:url` se construyen con `VITE_SITE_URL`
  (default `https://groupquimera.com.bo`).

---

## 15. Configuración

### Vite — [vite.config.ts](vite.config.ts)

Plugins: `@vitejs/plugin-react`, `@tailwindcss/vite` y `vite-plugin-image-optimizer`
(comprime PNG/JPG/WebP/SVG en build; usa `sharp` y `svgo`).

### Tailwind CSS v4

Integrado como **plugin de Vite** (no hay `tailwind.config.js` clásico). Estilos
globales y la directiva `@import "tailwindcss"` en `App.css` / `index.css`.

### SPA rewrites — [vercel.json](vercel.json)

- **Redirects 301** permanentes: `/services→/servicios`, `/projects→/proyectos`,
  `/contact→/contacto`.
- **Rewrite**: `/(.*) → /index.html` (sin esto, refrescar en `/proyectos` da 404).
- En nginx/Apache hay que configurar el equivalente (`try_files` a `index.html`).

### TypeScript / ESLint

`tsconfig.json` (referencias a `tsconfig.app.json` y `tsconfig.node.json`).
`eslint.config.js` con `typescript-eslint`, `eslint-plugin-react-hooks` y
`eslint-plugin-react-refresh`.

---

## 16. Variables de entorno (frontend)

Definidas en `.env.local` (gitignored). Plantilla en [.env.example](.env.example):

| Variable | Default | Uso |
|---|---|---|
| `VITE_BACKEND_URL` | `http://localhost:3001` | URL del backend NestJS. De acá se deriva el WebSocket de voz (http→ws / https→wss) y los endpoints `/leads`, `/bookings`, `/bookings/availability`. |
| `VITE_ENABLE_CHAT` | — | `'true'` monta el chatbot; cualquier otro valor lo oculta. |
| `VITE_SITE_URL` | `https://groupquimera.com.bo` | Base para canonical / OG. Setear en Vercel. |

> **El frontend NO contiene ninguna API key.** Todas (Groq, Deepgram, Resend)
> viven server-side en la API NestJS. El navegador solo habla con el backend.

---

## 17. Cómo correr en local

```bash
npm install
# crear .env.local con:
#   VITE_BACKEND_URL=http://localhost:3001
#   VITE_ENABLE_CHAT=true   (solo si el backend está corriendo)
npm run dev          # http://localhost:5173
```

Para usar el chatbot y el formulario de agendamiento hay que tener el **backend
NestJS** corriendo (repo `quimera-group-api`). Si no, dejá `VITE_ENABLE_CHAT`
sin `true` para ocultar el bot; el resto del sitio funciona igual.

Ver [PROYECTO.md](PROYECTO.md) para backend, despliegue y el detalle de la
arquitectura del bot de voz.
