/* eslint-disable react-refresh/only-export-components -- Entry de Node para el pre-render: nunca pasa por Fast Refresh. */
import { PassThrough } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router'
import { routes } from './router/routes'

export { PRERENDER_ROUTES } from './router/routes'

const ORIGIN = 'https://groupquimera.com.bo'

/**
 * Renderiza una ruta a HTML, para el pre-render (scripts/prerender.mjs).
 *
 * Usa renderToPipeableStream con onAllReady — y no renderToString — porque las
 * rutas usan React.lazy: renderToString devolvería el fallback vacío del
 * Suspense en vez del contenido de la página.
 *
 * hydrate={false} evita que se inyecte el blob de hidratación de React Router:
 * el cliente arranca con createBrowserRouter, no rehidrata este árbol.
 */
export function render(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const handler = createStaticHandler(routes)

    handler.query(new Request(ORIGIN + path)).then((context) => {
      if (context instanceof Response) {
        reject(new Error(`La ruta ${path} devolvió una redirección, no una página.`))
        return
      }

      const router = createStaticRouter(routes, context)
      let html = ''

      const sink = new PassThrough()
      sink.on('data', (chunk: Buffer) => (html += chunk))
      sink.on('end', () => resolve(html))
      sink.on('error', reject)

      const { pipe, abort } = renderToPipeableStream(
        <StaticRouterProvider router={router} context={context} hydrate={false} />,
        {
          onAllReady() {
            pipe(sink)
          },
          onError(error) {
            reject(error)
          },
        },
      )

      // Red de seguridad: un lazy() que nunca resuelve colgaría el build.
      setTimeout(abort, 20_000)
    }, reject)
  })
}
