import { Link, useLocation } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import quimeraLogo from '../assets/Positivo.svg'
import { useSiteConfig } from '../lib/siteConfig'
import { NAV_LINKS, SERVICE_LINKS, contactChannels, socialLinks } from '../data/navigation'

export const Navbar = () => {
  const config = useSiteConfig()
  // Los canales externos salen de la config (whatsapp/email/redes), así que se
  // resuelven en el render y no como constantes de módulo.
  const CHANNELS = contactChannels(config)
  const SOCIALS = socialLinks(config)

  const [open, setOpen] = useState(false)
  const isAnimatingRef = useRef(false)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const navItemsRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  // Timeline de apertura/cierre
  useEffect(() => {
    if (!overlayRef.current || !navItemsRef.current) return

    const bgs = overlayRef.current.querySelectorAll('.nav-bg')

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        isAnimatingRef.current = false
      },
      onReverseComplete: () => {
        isAnimatingRef.current = false
      },
    })

    tl.to(bgs, {
      scaleY: 1,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.inOut',
    })

    tl.to(
      navItemsRef.current,
      {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        duration: 0.75,
        ease: 'power3.inOut',
      },
      '-=0.6',
    )

    tlRef.current = tl

    return () => {
      tl.kill()
    }
  }, [])

  // Lock scroll cuando el menú está abierto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Cerrar overlay al cambiar de ruta.
  //
  // Es una red de seguridad, no el camino normal: los <Link> del overlay ya
  // llaman a closeIfOpen() al hacer click. Esto cubre las navegaciones que no
  // pasan por ahí — sobre todo el botón atrás del navegador, que si no dejaría
  // el menú abierto tapando la página nueva.
  //
  // eslint-disable: la regla pide sacar el setState del efecto, pero acá el
  // disparador es un sistema externo (el historial del navegador) y el cierre
  // tiene que ir acompañado del reverse() del timeline de GSAP. Derivar `open`
  // del pathname desincronizaría el estado de la animación, que se coordina con
  // isAnimatingRef. Se deja como está a propósito.
  const prevPath = useRef(location.pathname)
  useEffect(() => {
    if (prevPath.current !== location.pathname && open) {
      tlRef.current?.reverse()
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ver comentario de arriba
      setOpen(false)
    }
    prevPath.current = location.pathname
  }, [location.pathname, open])

  const handleToggle = () => {
    if (isAnimatingRef.current || !tlRef.current || !overlayRef.current) return
    isAnimatingRef.current = true

    if (!open) {
      tlRef.current.play()
    } else {
      tlRef.current.reverse()
    }

    setOpen(!open)
  }

  const closeIfOpen = () => {
    if (open) handleToggle()
  }

  return (
    <>
      {/* Top bar estático arriba: logo + toggler.

          pointer-events-none en el <nav> + pointer-events-auto en sus dos
          controles: la barra ocupa todo el ancho y va en z-60, o sea por encima
          del overlay (z-50), así que su caja —casi toda vacía— se comía los
          clicks de los links que quedaban debajo. El contenido del overlay va
          centrado en 50svh, así que en ventanas más bajas sube y se mete en esta
          banda: a 800px de alto se tragaba el link de Instagram, a 600px cinco
          links. Se veían perfecto; simplemente no respondían al click. */}
      <nav className='absolute top-0 left-0 right-0 w-full flex justify-between items-center p-4 z-[60] pointer-events-none'>
        <Link to='/' className='p-4 cursor-pointer pointer-events-auto' onClick={closeIfOpen}>
          <img src={quimeraLogo} alt='Quimera Group' className='h-12 w-auto' />
        </Link>

        <button
          onClick={handleToggle}
          className='nav-toggler p-4 flex flex-col items-center justify-center gap-[5px] cursor-pointer bg-transparent border-0 pointer-events-auto'
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          <span
            className='block w-10 h-0.5 origin-center'
            style={{
              backgroundColor: '#fff',
              transition: 'transform 0.4s ease',
              transform: open
                ? 'translateY(3.5px) rotate(45deg) scaleX(0.75)'
                : 'none',
            }}
          />
          <span
            className='block w-10 h-0.5 origin-center'
            style={{
              backgroundColor: '#fff',
              transition: 'transform 0.4s ease',
              transform: open
                ? 'translateY(-3.5px) rotate(-45deg) scaleX(0.75)'
                : 'none',
            }}
          />
        </button>
      </nav>

      {/* Overlay menu — solo llega hasta la mitad */}
      <div
        ref={overlayRef}
        data-testid='nav-overlay'
        className='fixed top-0 left-0 w-full pointer-events-none z-50'
        style={{ height: '50svh' }}
      >
        {/* 4 capas de fondo que animan en cascada */}
        <div
          className='nav-bg absolute top-0 left-0 w-full h-full'
          style={{
            backgroundColor: '#1a1a1a',
            transform: 'scaleY(0)',
            transformOrigin: 'top',
            willChange: 'transform',
            zIndex: -1,
          }}
        />
        <div
          className='nav-bg absolute top-0 left-0 w-full h-full'
          style={{
            backgroundColor: '#050505',
            transform: 'scaleY(0)',
            transformOrigin: 'top',
            willChange: 'transform',
            zIndex: -1,
          }}
        />
        <div
          className='nav-bg absolute top-0 left-0 w-full h-full'
          style={{
            backgroundColor: '#5a8a00',
            transform: 'scaleY(0)',
            transformOrigin: 'top',
            willChange: 'transform',
            zIndex: -1,
          }}
        />
        <div
          className='nav-bg absolute top-0 left-0 w-full h-full'
          style={{
            backgroundColor: '#83C400',
            transform: 'scaleY(0)',
            transformOrigin: 'top',
            willChange: 'transform',
            zIndex: -1,
          }}
        />

        {/* Contenido del menú.
            El wrapper centra verticalmente el bloque dentro del panel de 50svh
            (con clearance arriba para el toggler), así el menú se ve balanceado
            —mismo aire arriba y abajo— sin importar el zoom del navegador. */}
        <div
          ref={navItemsRef}
          className='relative flex items-center px-8 md:px-24 pt-24 pb-10 md:pt-24 md:pb-12 pointer-events-auto h-full'
          style={{
            backgroundColor: '#83C400',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
            willChange: 'clip-path',
          }}
        >
         <div className='w-full flex flex-col md:flex-row gap-8 md:gap-12 justify-center md:justify-start'>
          {/* Col 1 (solo desktop): redes arriba, landings de servicio abajo.
              Las landings viven acá y no en la lista principal para que el
              overlay les dé un link interno desde todas las páginas —antes solo
              se llegaba desde el footer y desde /servicios. */}
          <div className='hidden md:flex flex-col justify-between gap-8 md:flex-[2]'>
            <div className='flex flex-col gap-1.5'>
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target='_blank'
                  rel='noreferrer'
                  className='block text-white text-xl font-normal leading-tight hover:opacity-60 transition-opacity'
                >
                  {s.label}
                </a>
              ))}
            </div>
            <div className='flex flex-col gap-1.5'>
              <span className='text-white/60 text-[11px] uppercase tracking-[0.25em]'>Servicios</span>
              {SERVICE_LINKS.map((s) => (
                <Link
                  key={s.to}
                  to={s.to}
                  onClick={closeIfOpen}
                  className='block text-white/75 text-sm font-normal leading-tight hover:text-white transition-colors'
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 2: páginas principales + canales directos */}
          <div className='flex flex-col md:flex-row md:justify-between gap-10 md:gap-12 md:flex-[4]'>
            <div className='flex flex-col gap-2'>
              {NAV_LINKS.map((p) => (
                <Link
                  key={p.to}
                  to={p.to}
                  onClick={closeIfOpen}
                  className='block text-white font-normal leading-snug tracking-tight hover:opacity-70 transition-opacity'
                  style={{ fontSize: 'clamp(1rem, 1.75vw, 1.375rem)' }}
                >
                  {p.label}
                </Link>
              ))}
            </div>
            <div className='hidden md:flex flex-col gap-1.5 h-fit'>
              <span className='text-white/60 text-[11px] uppercase tracking-[0.25em]'>Escribinos</span>
              {CHANNELS.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  className='block text-white text-xl font-normal leading-tight hover:opacity-60 transition-opacity'
                >
                  {c.label}
                </a>
              ))}
            </div>
          </div>
         </div>
        </div>
      </div>
    </>
  )
}
