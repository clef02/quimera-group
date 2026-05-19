# Quimera Group — Documentación del Proyecto

Sitio web institucional de **Quimera Group**, agencia boliviana de marketing y
tecnología, con un **chatbot de voz** ("Quimera AI") embebido como widget en
todas las páginas.

---

## 1. Resumen

El proyecto son **dos aplicaciones separadas** que trabajan juntas:

| Proyecto | Repositorio | Qué es |
|---|---|---|
| **Frontend** | `github.com/clef02/quimera-group` | El sitio web (React + Vite). Build estático. |
| **Backend** | `github.com/clef02/quimera-group-api` | API NestJS. Relay de voz + captura de leads. |

El sitio está en español y apunta al mercado de Bolivia y LATAM. Presenta los
servicios de la agencia, el portfolio de proyectos, el equipo y el contacto.

---

## 2. Stack tecnológico

### Frontend
- **React 19** + **TypeScript**
- **Vite 7** (build y dev server)
- **Tailwind CSS v4** (plugin de Vite)
- **React Router v7** (`createBrowserRouter`)
- **Animaciones:** GSAP + Lenis (scroll suave) y Motion / Framer Motion v12
- **Íconos:** lucide-react

### Backend
- **NestJS 11** + **TypeScript**
- **ws** (servidor WebSocket para el relay de voz)
- **@nestjs/config** (variables de entorno)

### Servicios externos (IA del bot)
- **Deepgram Nova-3** — transcripción de voz a texto (STT), español
- **Deepgram Aura-2 Celeste** — síntesis de texto a voz (TTS), voz femenina LATAM
- **Groq Llama 3.3 70B** — el modelo de lenguaje (LLM)
- **Resend** — envío de emails con los leads capturados

---

## 3. El sitio web (frontend)

### Rutas
| Ruta | Página |
|---|---|
| `/` | Home |
| `/services` | Servicios |
| `/proyectos` | Portfolio de proyectos |
| `/nosotros` | Equipo |
| `/contacto` | Contacto |

### Estructura
- `src/pages/` — una página por ruta
- `src/components/` — componentes compartidos (Navbar, Footer, IntroLoader, etc.)
- `src/components/ChatWidget/` — el widget del chatbot
- `src/data/projects.ts` — datos del portfolio (proyectos + galería de anuncios)
- `src/assets/` — imágenes, videos y fuentes
- `src/router/router.tsx` — definición de rutas
- `src/hooks/useVoiceAgent.ts` — lógica del cliente de voz

Es una **SPA**: el servidor web debe redirigir todas las rutas a `index.html`
(si no, refrescar en `/proyectos` da 404). El repo incluye `vercel.json` con esa
regla; en nginx/Apache hay que configurar el equivalente.

---

## 4. El chatbot de voz "Quimera AI"

Widget flotante en la esquina inferior derecha. El visitante habla por
micrófono y el bot responde por voz, actuando como vendedor consultivo:
detecta qué necesita el negocio del visitante y, **solo si el visitante lo pide
explícitamente**, abre un formulario para capturar sus datos.

### Arquitectura — relay de backend

El navegador **NO** se conecta directo a Deepgram. Todo pasa por el backend:

```
Navegador  ──WebSocket──>  Backend NestJS  ──WebSocket──>  Deepgram
(/voice/stream)            (VoiceGateway)                  (+ Groq como LLM)
```

- El **backend** mintea el token de Deepgram, abre la conexión y **inyecta
  todas las API keys del lado servidor**. El navegador nunca ve una key.
- El **system prompt** y los contextos por página viven en el backend
  (`src/voice/agent-config.ts`). El frontend solo envía en qué página está el
  visitante (`{type:'init', page}`).
- El frontend tiene un **noise gate**: si el audio del micrófono está por
  debajo de un umbral, manda silencio para que el bot no quede escuchando ruido.

### Endpoints del backend
| Método | Ruta | Función |
|---|---|---|
| `GET` | `/` | Health check básico |
| `GET` | `/health` | Health check |
| `POST` | `/voice/session` | Mintea un token efímero de Deepgram |
| `WS` | `/voice/stream` | **Relay de voz** — el WebSocket del bot |
| `POST` | `/leads` | Recibe un lead capturado y envía email (Resend) |

### Flag de activación
El widget solo se monta si la variable `VITE_ENABLE_CHAT` vale `true`. Con
cualquier otro valor el bot queda oculto (útil para deploys sin backend).

---

## 5. Variables de entorno

### Frontend (`.env.local`)
```
VITE_BACKEND_URL=http://localhost:3001   # URL del backend. De acá se deriva el WS (http→ws)
VITE_ENABLE_CHAT=true                    # 'true' monta el bot; otro valor lo oculta
```
> El frontend **no lleva ninguna API key**. En producción, `VITE_BACKEND_URL`
> debe apuntar a la URL pública del backend (ej. `https://api.tudominio.com`).

### Backend (`.env`)
```
DEEPGRAM_API_KEY=...          # Deepgram master key (server-side)
DEEPGRAM_PROJECT_ID=...       # ID del proyecto Deepgram
RESEND_API_KEY=...            # Para enviar los emails de leads
LEAD_NOTIFICATION_EMAIL=...   # Email donde llegan los leads
LEAD_FROM_EMAIL=...           # Remitente del email
GROQ_API_KEY=...              # Llama 3.3 70B (LLM del bot)
ALLOWED_ORIGINS=              # Orígenes permitidos (CORS + WS). Vacío = todos (solo dev)
PORT=3001                     # Opcional, default 3001
```
> El `.env` del backend está **gitignoreado** — no viaja en el repo. Hay que
> crearlo manualmente en cada entorno. En producción, `ALLOWED_ORIGINS` debe
> ser el dominio real (ej. `https://tudominio.com`).

---

## 6. Correr en local

Requiere **Node.js 20+** (ideal 22) y npm.

### Backend
```bash
cd quimera-group-api
npm install
# crear el archivo .env con las variables de arriba
npm run start:dev      # compila y corre con auto-reload
```
Queda escuchando en `http://localhost:3001`.

### Frontend
```bash
cd quimera-group
npm install
# crear .env.local con VITE_BACKEND_URL=http://localhost:3001 y VITE_ENABLE_CHAT=true
npm run dev
```
Queda en `http://localhost:5173`.

---

## 7. Comandos

### Frontend
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (`tsc -b && vite build`) → carpeta `dist/` |
| `npm run preview` | Previsualiza el build |
| `npm run lint` | ESLint |

### Backend
| Comando | Qué hace |
|---|---|
| `npm run start:dev` | Dev con auto-reload (compila al vuelo) |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Corre el build (`node dist/main`) — requiere `build` previo |

---

## 8. Despliegue a producción

El **frontend** es estático: se buildea y se suben los archivos.
El **backend** es un proceso Node persistente: necesita un servidor que lo
mantenga corriendo (VPS). El hosting compartido no sirve para el backend.

### Checklist obligatorio
1. **Clonar los 2 repos** en el servidor.
2. **Crear el `.env` del backend** con todas las keys (no viene en el repo).
   `ALLOWED_ORIGINS` debe ser el dominio de producción.
3. **Buildear el frontend** con `VITE_BACKEND_URL` apuntando a la URL pública
   del backend (NO `localhost`). Luego subir `dist/`.
4. **Proxy del WebSocket** — el servidor web (nginx/Apache) debe proxear
   `/voice/stream` **con los headers de upgrade a WebSocket**. Sin esto el bot
   no funciona.
5. **HTTPS / WSS obligatorio** — el micrófono del navegador exige HTTPS y el
   WebSocket exige WSS. Configurar SSL (ej. certbot).
6. **Proceso persistente** — correr el backend con un gestor de procesos
   (pm2 o systemd), no `npm start` a mano.

### Notas operativas
- **Groq free tier**: límite de ~100k tokens/día en `llama-3.3-70b-versatile`.
  Con tráfico real se puede agotar — monitorear o subir de plan.
- El build del frontend puede consumir mucha RAM por la optimización de
  imágenes; conviene buildear en una máquina con recursos y subir solo `dist/`.
- El backend en ejecución es liviano (~150-250 MB de RAM): solo retransmite
  audio, el trabajo pesado de IA ocurre en Groq y Deepgram.

---

## 9. Estado actual

- ✅ Sitio web completo y funcional
- ✅ Chatbot de voz funcionando con relay de backend (keys protegidas)
- ✅ Captura de leads con notificación por email
- ✅ Ambos repos en GitHub
- ⏳ Pendiente: despliegue en el VPS de producción
