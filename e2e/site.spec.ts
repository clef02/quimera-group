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

/**
 * Ancla que apunta a un id que no existe en esa página = click que no hace nada.
 *
 * Es el bug que tenían los CTA del sitio: `href="#contacto"` repartido en 21
 * lugares, cuando el id `contacto` solo existía en home, proyectos y nosotros.
 * En las cinco landings de servicio, /servicios y los artículos del blog, el
 * botón principal de conversión no llevaba a ningún lado. Y en la home el peor
 * caso: el CTA "Empezá tu proyecto" vivía DENTRO de `<div id="contacto">`, así
 * que apuntaba a la sección donde ya estaba.
 *
 * Ahora todos van a /contacto, que es donde está el formulario. Este test es
 * genérico a propósito: cubre cualquier ancla futura, no solo #contacto.
 */
for (const route of PUBLIC_ROUTES) {
  test(`sin anclas rotas en ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' })
    // Scroll para que monte lo que aparece con whileInView.
    await page.mouse.wheel(0, 4000)
    await page.waitForTimeout(400)

    const rotas = await page.evaluate(() =>
      ([...document.querySelectorAll('a[href^="#"]')] as HTMLAnchorElement[])
        .map((a) => {
          const id = a.getAttribute('href')!.slice(1)
          const texto = (a.textContent || '').trim().slice(0, 40)
          if (id === '') return `"${texto}" -> href="#" (sin destino)`
          return document.getElementById(id) ? null : `"${texto}" -> #${id} (ese id no existe acá)`
        })
        .filter(Boolean),
    )

    expect(rotas, `anclas que no llevan a ningún lado en ${route}`).toEqual([])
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

test('navbar y footer: ningún hipervínculo muerto', async ({ page }) => {
  // Regresión de los links muertos que estuvieron en producción: tres "#" en la
  // navbar (Privacidad, Términos, Cookies), dos en el footer (Legales,
  // Privacidad) y "Agendar llamada" apuntando a "#contacto", un ancla que solo
  // existe en 3 de las 12 rutas públicas. Ninguno rompía nada: el click
  // simplemente no hacía nada.
  await page.goto('/', { waitUntil: 'networkidle' })

  const links = await page
    .locator('[data-testid="nav-overlay"] a, footer a')
    .evaluateAll((as) =>
      as.map((a) => ({
        href: a.getAttribute('href') ?? '',
        text: (a.textContent || a.getAttribute('aria-label') || '').trim(),
      })),
    )

  // Piso de cordura: si el selector deja de matchear, el resto del test pasaría
  // en vacío y no verificaría nada.
  expect(links.length, 'no se encontró ningún link de navbar/footer').toBeGreaterThan(10)

  const muertos = links.filter((l) => l.href === '' || l.href.startsWith('#'))
  expect(muertos, 'links sin destino real en navbar/footer').toEqual([])

  // El blog salió del menú de la derecha del footer y se movió a la columna
  // izquierda: tiene que seguir estando en el footer, en algún lado.
  const footerHrefs = await page.locator('footer a').evaluateAll((as) =>
    as.map((a) => a.getAttribute('href') ?? ''),
  )
  expect(footerHrefs, 'el footer perdió el link al blog').toContain('/blog')

  // Los destinos internos tienen que responder 200. Un 404 acá significa que la
  // ruta no está en PRERENDER_ROUTES: existe en el router pero no tiene HTML, y
  // el `try_files` de nginx no encuentra su carpeta.
  const internos = [...new Set(links.filter((l) => l.href.startsWith('/')).map((l) => l.href))]
  expect(internos.length, 'la navbar/footer debería tener rutas internas').toBeGreaterThan(5)
  for (const href of internos) {
    const res = await page.request.get(href)
    expect(res.status(), `${href} (link de navbar/footer) no responde 200`).toBe(200)
  }

  // Los externos (redes, mailto, wa.me) no se piden —no queremos pegarle a
  // Instagram desde CI—, pero sí tienen que ser URLs absolutas usables.
  const externos = links.filter((l) => !l.href.startsWith('/'))
  for (const l of externos) {
    expect(l.href, `"${l.text}" no es un destino externo válido`).toMatch(/^(https?:|mailto:|tel:)/)
  }
})

/**
 * Reset del scroll al cambiar de ruta (ver el efecto en components/Layout.tsx).
 *
 * OJO AL ELEGIR LAS RUTAS DE ESTE TEST: casi cualquier par de rutas pasa sin el
 * fix, por un efecto colateral que no hay que confundir con el arreglo. Todas
 * las páginas menos la home son `lazy()`, y mientras baja el chunk el Suspense
 * renderiza null: el body queda en altura 0 y el navegador clampea el scroll a 0
 * él solo. Medido: navegar a un chunk frío daba scrollY=0 con y sin el fix.
 *
 * Los dos casos de abajo son los que sí fallan sin el reset, porque el contenido
 * nunca desaparece y la altura no colapsa:
 *   A) ir a la home, que es la única ruta con import directo en routes.tsx.
 *   B) volver a una ruta cuyo chunk ya se descargó antes en la misma sesión.
 * Sin el fix quedaban en 4823px y 4872px respectivamente.
 */
const scrollY = (page: Page) => page.evaluate(() => window.scrollY)

/**
 * Espera a que la ruta nueva esté realmente renderizada y la transición haya
 * terminado. `waitForURL` vuelve en cuanto cambia la URL, cuando el chunk lazy
 * todavía no bajó: en ese momento el body mide 0 y un `mouse.wheel` no mueve
 * nada, así que sin esta espera el test se mide a sí mismo.
 */
const esperarPaginaLista = async (page: Page) => {
  await page.waitForFunction(() => document.body.scrollHeight > window.innerHeight * 2)
  await page.waitForTimeout(1800) // la transición de página dura ~1.65s
}

/**
 * Un link puede existir, apuntar bien y devolver 200 —todo lo que verifica el
 * test de arriba— y aun así no ser clickeable porque otro elemento le tapa la
 * caja. Pasó con el wordmark gigante "Quimera" del footer: `leading-[0.8]` sobre
 * 30vw deja la caja del <h2> mucho más alta que las letras visibles, así que se
 * montaba sobre los últimos items del menú. No se veía nada (es espacio vacío) y
 * el cursor ni cambiaba: "Nosotros" y "Contacto" parecían no tener link.
 *
 * Se prueba en varios anchos porque el tamaño está en vw y el solape escala con
 * la pantalla: sin `pointer-events-none` quedaban tapados 1 link a 1280px,
 * 2 a 1600px, 3 a 1920px y 6 a 2560px. Un test a un solo ancho lo dejaría pasar.
 */
for (const width of [1280, 1600, 1920, 2560]) {
  test(`footer: ningún link tapado por otro elemento a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.querySelector('footer')?.scrollIntoView({ block: 'end' }))
    await page.waitForTimeout(1200)

    const tapados = await page.evaluate(() =>
      ([...document.querySelectorAll('footer a')] as HTMLAnchorElement[])
        .map((a) => {
          const r = a.getBoundingClientRect()
          // Solo los que están visibles en el viewport: elementFromPoint no
          // sirve para nada fuera de pantalla.
          if (r.width === 0 || r.top < 0 || r.bottom > window.innerHeight) return null
          const encima = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          if (encima === a || a.contains(encima)) return null
          const nombre = (a.textContent || a.getAttribute('aria-label') || '?').trim()
          return `"${nombre}" tapado por <${(encima as HTMLElement | null)?.tagName ?? 'null'}>`
        })
        .filter(Boolean),
    )

    expect(tapados, `links del footer que no reciben su propio click a ${width}px`).toEqual([])
  })
}

/**
 * Mismo problema que el wordmark del footer, del otro lado del sitio: el top bar
 * <nav> ocupa todo el ancho en z-60 —por encima del overlay, que va en z-50— pero
 * lo único interactivo que tiene son el logo y el toggler. Su caja, casi toda
 * vacía, se comía los clicks de los links que caían debajo.
 *
 * El contenido del overlay va centrado dentro de 50svh, así que cuanto más baja
 * la ventana más sube y más se mete en esa banda. Medido sin
 * `pointer-events-none`: a 800px de alto se tragaba Instagram, a 768px también
 * "Inicio", y a 600px cinco links. Se veían perfecto y no respondían al click,
 * así que hay que probar por altura — a 900px no se reproduce.
 */
for (const height of [600, 700, 768, 800, 900]) {
  test(`navbar: ningún link del overlay tapado a ${height}px de alto`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height })
    await page.goto('/', { waitUntil: 'networkidle' })

    // Que el toggler siga respondiendo es parte del test: si el
    // pointer-events-auto de los controles se cayera, el menú no abriría.
    await page.getByLabel('Abrir menú').click()
    await expect(page.getByLabel('Cerrar menú')).toBeVisible()
    await page.waitForTimeout(1500) // timeline de GSAP (bgs 0.75s + clip-path)

    const tapados = await page.evaluate(() => {
      const overlay = document.querySelector('[data-testid="nav-overlay"]')
      if (!overlay) throw new Error('no se encontró el overlay de la navbar')
      return ([...overlay.querySelectorAll('a')] as HTMLAnchorElement[])
        .map((a) => {
          const r = a.getBoundingClientRect()
          if (r.width === 0) return null
          const encima = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          if (encima === a || a.contains(encima)) return null
          const tag = (encima as HTMLElement | null)?.tagName ?? 'null'
          return `"${(a.textContent || '').trim()}" tapado por <${tag}>`
        })
        .filter(Boolean)
    })

    expect(tapados, `links del overlay que no reciben su click a ${height}px`).toEqual([])
  })
}

test('navbar: el logo vuelve a la home', async ({ page }) => {
  // Guarda del pointer-events-none del <nav>: el logo tiene que conservar su
  // pointer-events-auto o deja de ser clickeable.
  await page.goto('/nosotros', { waitUntil: 'networkidle' })
  await page.locator('nav a[href="/"]').click()
  await page.waitForURL(/\/$/)
  expect(new URL(page.url()).pathname).toBe('/')
})

test('al navegar a la home se entra arriba (ruta no-lazy)', async ({ page }) => {
  await page.goto('/nosotros', { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 2500)
  await expect.poll(() => scrollY(page), { timeout: 4000 }).toBeGreaterThan(500)

  await page.locator('footer a[href="/"]').first().click()
  await page.waitForURL(/\/$/)

  // La transición de página dura ~1.65s y tapa el salto mientras ocurre.
  await expect.poll(() => scrollY(page), { timeout: 6000 }).toBeLessThan(50)

  // El reset tiene que haber pasado por Lenis: con un window.scrollTo suelto su
  // estado interno queda en el valor viejo y el primer gesto del usuario rebota
  // de un salto a la posición de la página anterior.
  await page.mouse.wheel(0, 120)
  await page.waitForTimeout(800)
  expect(await scrollY(page), 'Lenis rebotó a la posición anterior').toBeLessThan(600)
})

test('al volver a una ruta ya visitada se entra arriba (chunk cacheado)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })

  // Primera visita: baja el chunk de /nosotros y queda en caché.
  await page.locator('footer a[href="/nosotros"]').click()
  await page.waitForURL('**/nosotros')
  await esperarPaginaLista(page)

  await page.locator('footer a[href="/proyectos"]').click()
  await page.waitForURL('**/proyectos')
  await esperarPaginaLista(page)

  await page.mouse.wheel(0, 2500)
  await expect.poll(() => scrollY(page), { timeout: 4000 }).toBeGreaterThan(500)

  // Segunda visita: el chunk ya está, no hay hueco de Suspense que colapse la
  // altura, así que el scroll solo baja a 0 si el Layout lo resetea.
  await page.locator('footer a[href="/nosotros"]').click()
  await page.waitForURL('**/nosotros')
  await expect.poll(() => scrollY(page), { timeout: 6000 }).toBeLessThan(50)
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
