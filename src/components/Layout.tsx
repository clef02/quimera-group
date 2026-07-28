import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { IntroLoader } from './IntroLoader'
import { PageTransitionLoader } from './PageTransitionLoader'
import { ChatWidget } from './ChatWidget/ChatWidget'
import { AnalyticsTracker } from './AnalyticsTracker'

export const Layout = () => {
  const location = useLocation()
  const isFirstRender = useRef(true)
  // Capturamos el valor ANTES del useEffect — primera carga vs navegación
  const isFirst = isFirstRender.current

  useEffect(() => {
    isFirstRender.current = false
  }, [])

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
