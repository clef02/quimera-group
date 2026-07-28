import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { trackPageView } from '../lib/blogApi'

/**
 * Registra una visita cada vez que cambia la ruta del sitio. No hace nada en
 * el panel (/admin) ni durante el pre-render (el efecto solo corre en cliente).
 * Es best-effort: si el backend no está, falla en silencio.
 */
export const AnalyticsTracker = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/admin')) return
    trackPageView(pathname)
  }, [pathname])

  return null
}
