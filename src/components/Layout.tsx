import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { IntroLoader } from './IntroLoader'
import { PageTransitionLoader } from './PageTransitionLoader'
import { ChatWidget } from './ChatWidget/ChatWidget'
import { AnalyticsTracker } from './AnalyticsTracker'
import { scrollToTop } from '../animations/lenis'

export const Layout = () => {
  const location = useLocation()
  const isFirstRender = useRef(true)
  // Capturamos el valor ANTES del useEffect — primera carga vs navegación:
  // en el arranque del sitio va el IntroLoader, y de ahí en más el loader
  // corto de transición entre páginas.
  //
  // eslint-disable: la regla prohíbe leer un ref durante el render porque el
  // render tiene que ser puro. La alternativa sería useState + setState en un
  // efecto, que rompe la OTRA regla (set-state-in-effect) y además mete un
  // render extra en el arranque, justo donde está el intro. React no tiene una
  // API de primera clase para "¿es el primer montaje?", así que se deja el ref:
  // se escribe una sola vez, en un efecto sin dependencias, y nunca vuelve a
  // cambiar — no hay riesgo real de leer un valor rasgado entre renders.
  // eslint-disable-next-line react-hooks/refs -- ver comentario de arriba
  const isFirst = isFirstRender.current

  useEffect(() => {
    isFirstRender.current = false
  }, [])

  // Reset del scroll al cambiar de ruta.
  //
  // Sin esto, entrar a otra página desde la mitad de una te deja a la misma
  // altura: cambia el contenido pero no la posición, así que caés en el medio de
  // la página nueva. React Router no lo hace solo, y el único lugar que lo
  // intentaba era blogArticle.tsx con un window.scrollTo suelto.
  //
  // Va por scrollToTop() justamente para no usar window.scrollTo: acá el scroll
  // lo maneja Lenis, y moverlo por atrás le deja el estado interno desfasado —
  // ver el comentario del helper en animations/lenis.ts.
  //
  // El salto no se ve porque el PageTransitionLoader ya está tapando la pantalla
  // cuando corre este efecto.
  //
  // Con hash en la URL no se toca nada, para no pisar la navegación a un ancla.
  useEffect(() => {
    if (location.hash) return
    scrollToTop()
  }, [location.pathname, location.hash])

  return (
    <>
      {isFirst ? (
        <IntroLoader key={location.pathname} fast />
      ) : (
        <PageTransitionLoader key={location.pathname} />
      )}

      {/* Fade blur fijo abajo - global */}
      <div
        className='fixed bottom-0 left-0 right-0 h-32 z-40 pointer-events-none'
        style={{
          backdropFilter: 'blur(10px)',
          WebkitMaskImage: 'linear-gradient(to top, black 20%, transparent 100%)',
          maskImage: 'linear-gradient(to top, black 20%, transparent 100%)',
        }}
      ></div>

      <Outlet />

      <ChatWidget />
      <AnalyticsTracker />
    </>
  )
}
