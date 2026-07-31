// Simula el server de produccion para testear contra algo mas fiel que
// `npm run dev` o `vite preview`: try_files $uri $uri/ =404 para el estatico
// (igual que deploy/nginx.conf.example) mas proxy_pass de /api/ hacia la API
// real sin el prefijo (igual que deploy/nginx-api.conf.example).
//
// Soporta Range requests (206 Partial Content) para archivos estaticos: sin
// esto, un <video preload="metadata"> deja el pedido colgado y Chrome lo
// cancela con net::ERR_ABORTED — un falso positivo de este simulador, no un
// bug del sitio. nginx real soporta Range de fabrica; este script lo replica
// a mano porque es un servidor Node minimo, sin las libs de nginx.
//
// Uso: SIM_ROOT=./dist SIM_API_PORT=3010 SIM_PORT=4200 node e2e/nginx-sim.mjs
import { createServer, request as httpRequest } from 'node:http'
import { existsSync, statSync, createReadStream } from 'node:fs'
import { join, extname, resolve, sep } from 'node:path'

const ROOT = resolve(process.env.SIM_ROOT || 'dist')
const API_PORT = Number(process.env.SIM_API_PORT || 3010)
const PORT = Number(process.env.SIM_PORT || 4200)

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.txt': 'text/plain', '.xml': 'application/xml',
}

const REDIRECTS = { '/services': '/servicios', '/projects': '/proyectos', '/contact': '/contacto' }

createServer((req, res) => {
  const uri = decodeURIComponent(req.url.split('?')[0])

  if (REDIRECTS[uri]) {
    res.writeHead(301, { Location: REDIRECTS[uri] })
    return res.end()
  }

  if (uri.startsWith('/api/')) {
    const qs = req.url.includes('?') ? '?' + req.url.split('?')[1] : ''
    const upstreamPath = uri.replace(/^\/api/, '') + qs
    const proxied = httpRequest(
      { host: '127.0.0.1', port: API_PORT, path: upstreamPath, method: req.method,
        headers: { ...req.headers, host: `127.0.0.1:${API_PORT}` } },
      (up) => { res.writeHead(up.statusCode, up.headers); up.pipe(res) },
    )
    proxied.on('error', () => { res.writeHead(502); res.end('bad gateway') })
    req.pipe(proxied)
    return
  }

  // Streaming y no readFileSync: leer un video de varios MB entero a memoria
  // en cada pedido bloquea el event loop de este proceso Node de un solo hilo,
  // y bajo la ráfaga de una corrida de Playwright eso alcanza para colgar
  // OTROS pedidos en simultáneo y que el navegador los cancele (net::ERR_ABORTED)
  // — ruido del harness, no un bug del sitio.
  const sendFile = (p, code = 200) => {
    const contentType = MIME[extname(p)] ?? 'application/octet-stream'
    const { size } = statSync(p)
    const range = code === 200 ? req.headers.range : undefined

    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range)
      const start = m[1] ? Number(m[1]) : 0
      const end = m[2] ? Number(m[2]) : size - 1
      res.writeHead(206, {
        'Content-Type': contentType,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
      })
      return createReadStream(p, { start, end }).pipe(res)
    }

    res.writeHead(code, { 'Content-Type': contentType, 'Accept-Ranges': 'bytes', 'Content-Length': size })
    createReadStream(p).pipe(res)
  }

  // path.join no protege contra ../: sin este chequeo, un pedido a
  // /../../.env (o su forma %2e%2e escapada, que decodeURIComponent ya
  // resolvió arriba) serviría archivos de fuera de dist/ — incluido el .env
  // real con las API keys. resolve() + startsWith ancla todo dentro de ROOT.
  const safeJoin = (...parts) => {
    const p = resolve(ROOT, ...parts.map((s) => s.replace(/^\/+/, '')))
    return p === ROOT || p.startsWith(ROOT + sep) ? p : null
  }

  const exact = safeJoin(uri)
  if (exact && existsSync(exact) && statSync(exact).isFile()) return sendFile(exact)
  const asDir = safeJoin(uri, 'index.html')
  if (asDir && existsSync(asDir)) return sendFile(asDir)

  // location = /admin + location /admin/ { try_files ... /index.html; } —
  // /admin y /admin/login son solo de cliente, nunca pre-renderizadas, así
  // que caen directo a este fallback en vez del =404 general (ver
  // nginx.conf.example).
  if (uri === '/admin' || uri.startsWith('/admin/')) return sendFile(join(ROOT, 'index.html'))

  return sendFile(join(ROOT, '404.html'), 404)
}).listen(PORT, '127.0.0.1', () => console.log(`nginx-sim escuchando en 127.0.0.1:${PORT} (root=${ROOT}, api=${API_PORT})`))
