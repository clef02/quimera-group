import { test, expect, type Page } from '@playwright/test'

/**
 * Corre contra el build de producción real, servido por un simulador de nginx
 * (try_files + proxy /api) con la API real detrás. NO contra `npm run dev` ni
 * `vite preview` — ese último hace SPA fallback y esconde justo los bugs de
 * ruteo que estas pruebas buscan.
 *
 * Deliberadamente NO se hace:
 * - Abrir el chat de voz: ChatPanel llama start() en un useEffect al montar,
 *   así que un click abre una conexión real a Deepgram/Groq con las keys del
 *   .env real.
 * - Completar el wizard de calificación o el formulario de agendamiento:
 *   dispara un email real por Resend y, en bookings, un evento real de
 *   Google Calendar.
 *
 * RUIDO CONOCIDO: una página con un solo <video preload="metadata"> puede
 * fallar de vez en cuando con net::ERR_ABORTED en ese request — no es
 * necesariamente una regresión. Chrome puede cancelar la precarga de metadata
 * de un video por scheduling interno propio, sin que sea un problema del
 * server ni del sitio. Antes de asumir que rompiste algo: volvé a correr esa
 * página sola 2-3 veces (`npx playwright test -g "<ruta>"`). Si falla siempre
 * con el MISMO video, ahí sí es señal real — así se encontró que /servicios
 * (la única página con DOS <video autoPlay preload="metadata"> a la vez)
 * pierde uno de los dos de forma reproducible en cualquier server, incluido
 * `vite preview`.
 */

const PUBLIC_ROUTES = [
  '/', '/servicios', '/proyectos', '/nosotros', '/contacto',
  '/diseno-web', '/publicidad', '/redes-sociales', '/automatizacion-ia', '/branding',
  '/blog', '/blog/que-es-un-agente-de-ia',
]

type PageIssue = { type: string; detail: string }

/** Adjunta listeners y devuelve un array que se va llenando con lo que encuentre. */
function collectIssues(page: Page): PageIssue[] {
  const issues: PageIssue[] = []

  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      issues.push({ type: `console.${msg.type()}`, detail: msg.text() })
    }
  })
  page.on('pageerror', (err) => {
    issues.push({ type: 'pageerror', detail: err.message })
  })
  page.on('requestfailed', (req) => {
    // Bloqueamos analytics a propósito (ver beforeEach) — no es un error real.
    if (req.url().includes('/api/analytics/track')) return
    issues.push({ type: 'requestfailed', detail: `${req.method()} ${req.url()} — ${req.failure()?.errorText}` })
  })
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('/api/analytics/track')) {
      issues.push({ type: `http-${res.status()}`, detail: res.url() })
    }
  })

  return issues
}

test.beforeEach(async ({ page }) => {
  // No contaminar la tabla real de analytics de Supabase con tráfico sintético.
  // `fulfill` y no `abort`: abortar hace que el navegador logee
  // "Failed to load resource: net::ERR_FAILED" en console — un falso positivo
  // que no distingue esta intercepción a propósito de un error real.
  await page.route('**/api/analytics/track', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
})

for (const route of PUBLIC_ROUTES) {
  test(`ruta pública sin errores: ${route}`, async ({ page }) => {
    const issues = collectIssues(page)

    const response = await page.goto(route, { waitUntil: 'networkidle' })
    expect(response?.status(), `${route} debería responder 200`).toBe(200)

    const title = await page.title()
    expect(title.length, `${route} debería tener un <title> no vacío`).toBeGreaterThan(0)

    // Deja tiempo a las animaciones whileInView / lazy loads a disparar.
    await page.mouse.wheel(0, 2000)
    await page.waitForTimeout(300)

    if (issues.length) {
      console.log(`\n--- Issues en ${route} ---`)
      for (const i of issues) console.log(`  [${i.type}] ${i.detail}`)
    }
    expect(issues, `errores encontrados en ${route}`).toEqual([])
  })
}

test('URL inventada da 404 real (no la home)', async ({ page }) => {
  const response = await page.goto('/no-existe-xyz-12345')
  expect(response?.status()).toBe(404)
  await expect(page.locator('body')).not.toContainText('Quimera Group | Agencia')
})

test('redirects de las URLs viejas en inglés', async ({ page }) => {
  for (const [from, to] of [['/services', '/servicios'], ['/projects', '/proyectos'], ['/contact', '/contacto']] as const) {
    const response = await page.goto(from)
    expect(new URL(response!.url()).pathname, `${from} debería terminar en ${to}`).toBe(to)
  }
})

test('nav: el overlay abre y cierra sin errores', async ({ page }) => {
  const issues = collectIssues(page)
  await page.goto('/')
  await page.getByLabel('Abrir menú').click()
  await expect(page.getByLabel('Cerrar menú')).toBeVisible()
  await page.getByLabel('Cerrar menú').click()
  await page.waitForTimeout(300)
  expect(issues).toEqual([])
})

test('wizard de calificación: el primer paso es interactivo (sin enviar)', async ({ page }) => {
  const issues = collectIssues(page)
  await page.goto('/contacto', { waitUntil: 'networkidle' })
  await expect(page.getByText('¿Cómo te contactamos?')).toBeVisible()
  expect(issues).toEqual([])
})

test('admin: /admin y /admin/login cargan directo (deep link / F5)', async ({ page }) => {
  // Regresión del bug encontrado con Playwright: sin el `location /admin` con
  // fallback a index.html en nginx.conf.example, un hit directo (o un F5
  // estando en el panel) daba 404 real, porque estas rutas —a propósito— no
  // están en PRERENDER_ROUTES y nunca existe un dist/admin/index.html.
  for (const path of ['/admin', '/admin/login']) {
    const response = await page.goto(path)
    expect(response?.status(), `${path} debería responder 200, no 404`).toBe(200)
  }
})

test('imágenes visibles sin roturas en la home', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 3000)
  await page.waitForTimeout(500)
  const broken = await page.locator('img').evaluateAll((imgs) =>
    imgs
      .filter((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth === 0)
      .map((img) => (img as HTMLImageElement).src),
  )
  expect(broken, 'imágenes rotas encontradas').toEqual([])
})
