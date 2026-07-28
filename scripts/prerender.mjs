/**
 * Pre-render: convierte la SPA en un HTML propio por ruta.
 *
 * Sin esto el servidor devuelve la misma home para cualquier URL, y ni Google
 * ni los crawlers de IA (que no ejecutan JS) ven el contenido de las páginas.
 *
 * Corre después de `vite build` y `vite build --ssr`. Para cada ruta:
 *   1. renderiza el árbol de React a HTML (dist-ssr/entry-server.js)
 *   2. sube al <head> los tags que PageMeta emitió dentro del body
 *      (React 19 solo los hoistea de verdad cuando renderiza el documento entero)
 *   3. borra del template los tags de fallback para no duplicarlos
 *   4. escribe dist/<ruta>/index.html
 *
 * Al final valida el resultado y aborta el build si algo no cierra.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = resolve('dist')
const SSR_ENTRY = resolve('dist-ssr/entry-server.js')
const ORIGIN = 'https://groupquimera.com.bo'

const { render, PRERENDER_ROUTES } = await import(pathToFileURL(SSR_ENTRY).href)

// Tags que PageMeta renderiza dentro del body y que pertenecen al <head>.
const HEAD_TAGS = /<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*rel="canonical"[^>]*>/g

// Tags de fallback del template, que cada página reemplaza por los suyos.
const stripFallback = (html) =>
  html
    .replace(/[ \t]*<title>[\s\S]*?<\/title>\n?/, '')
    .replace(/[ \t]*<meta name="description"[^>]*>\n?/, '')
    .replace(/[ \t]*<meta property="og:[^>]*>\n?/g, '')
    .replace(/[ \t]*<meta name="twitter:[^>]*>\n?/g, '')

/**
 * El template es el dist/index.html recién salido de `vite build`, con el root
 * vacío. Como este script lo sobrescribe con la home pre-renderizada, guardamos
 * una copia intacta: así se puede volver a correr el pre-render solo, sin
 * rehacer el build entero.
 */
const TEMPLATE_CACHE = resolve('dist-ssr/template.html')

const readTemplate = () => {
  const fresh = readFileSync(join(DIST, 'index.html'), 'utf8')
  if (fresh.includes('<div id="root"></div>')) {
    writeFileSync(TEMPLATE_CACHE, fresh, 'utf8')
    return fresh
  }
  if (existsSync(TEMPLATE_CACHE)) return readFileSync(TEMPLATE_CACHE, 'utf8')
  throw new Error('dist/index.html ya está pre-renderizado y no hay copia del template. Corré `npm run build`.')
}

const template = readTemplate()

const outputFor = (route) =>
  route === '/' ? join(DIST, 'index.html') : join(DIST, route.slice(1), 'index.html')

const written = []

for (const route of [...PRERENDER_ROUTES, '/404']) {
  const body = await render(route)

  const headTags = body.match(HEAD_TAGS) ?? []
  const cleanBody = body.replace(HEAD_TAGS, '')

  const title = headTags.find((t) => t.startsWith('<title>'))
  const canonical = headTags.find((t) => t.includes('rel="canonical"'))

  if (!title) throw new Error(`La ruta ${route} no emitió <title>. ¿Le falta <PageMeta>?`)
  if (!canonical) throw new Error(`La ruta ${route} no emitió <link rel="canonical">.`)

  const is404 = route === '/404'
  const extra = is404 ? ['<meta name="robots" content="noindex" />'] : []

  const html = stripFallback(template)
    .replace('</head>', `    ${[...headTags, ...extra].join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${cleanBody}</div>`)

  const outFile = is404 ? join(DIST, '404.html') : outputFor(route)
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, html, 'utf8')
  written.push({ route, outFile, html })
}

// ---------------------------------------------------------------- validación

const problems = []
const titles = new Map()

for (const { route, outFile, html } of written) {
  const rel = outFile.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', '')

  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1] ?? ''

  if (titles.has(title)) problems.push(`${route}: título repetido con ${titles.get(title)} — "${title}"`)
  titles.set(title, route)

  if (route !== '/404') {
    const expected = route === '/' ? `${ORIGIN}/` : `${ORIGIN}${route}`
    if (canonical !== expected) problems.push(`${route}: canonical es "${canonical}", se esperaba "${expected}"`)
  }

  if ((html.match(/<title>/g) ?? []).length !== 1) problems.push(`${route}: hay más de un <title>`)
  if (!html.includes('"@type": "Organization"')) problems.push(`${route}: se perdió el JSON-LD de Organization`)
  if (!html.includes('hreflang="es-BO"')) problems.push(`${route}: se perdieron los hreflang`)

  // Todo asset referenciado tiene que existir en dist/. Los nombres llegan
  // URL-encodeados (los archivos tienen espacios), hay que decodificar antes.
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    const file = join(DIST, decodeURIComponent(m[1]))
    if (!existsSync(file)) problems.push(`${route}: referencia ${m[1]}, que no existe en dist/`)
  }

  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')
  const words = text.split(/\s+/).filter((w) => w.length > 2).length

  console.log(
    `${route.padEnd(12)} -> ${rel.padEnd(28)} ${String(words).padStart(5)} palabras  ${title.slice(0, 46)}`,
  )
}

if (problems.length) {
  console.error('\nPre-render inválido:')
  for (const p of problems) console.error('  - ' + p)
  process.exit(1)
}

console.log(`\nOK — ${written.length} páginas pre-renderizadas, cada una con su título y canonical.`)
