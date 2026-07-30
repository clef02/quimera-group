import { Link, useLocation } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import quimeraLogo from '../assets/Positivo.svg'
import { useSiteConfig, waLink } from '../lib/siteConfig'

const PRIMARY_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios', to: '/servicios' },
  { label: 'Proyectos', to: '/proyectos' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' },
]

const LEGAL = [
  { label: 'Privacidad', href: '#' },
  { label: 'Términos', href: '#' },
  { label: 'Cookies', href: '#' },
]

export const Navbar = () => {
  const config = useSiteConfig()
  const SECONDARY_LINKS = [
    { label: 'Agendar llamada', href: '#contacto' },
    { label: 'WhatsApp', href: waLink(config.whatsapp) },
    { label: 'Email', href: `mailto:${config.email}` },
  ]
  const SOCIALS = [
    { label: 'Instagram', href: config.instagram },
    { label: 'LinkedIn', href: config.linkedin },
    { label: 'Facebook', href: config.facebook },
  ]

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
      {/* Top bar estático arriba: logo + toggler */}
      <nav className='absolute top-0 left-0 right-0 w-full flex justify-between items-center p-4 z-[60]'>
        <Link to='/' className='p-4 cursor-pointer' onClick={closeIfOpen}>
          <img src={quimeraLogo} alt='Quimera Group' className='h-12 w-auto' />
        </Link>

        <button
          onClick={handleToggle}
          className='nav-toggler p-4 flex flex-col items-center justify-center gap-[5px] cursor-pointer bg-transparent border-0'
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
          {/* Col 1: socials + legal */}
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
              <Link
                to='/blog'
                onClick={closeIfOpen}
                className='block text-white text-xl font-normal leading-tight hover:opacity-60 transition-opacity'
              >
                Blog
              </Link>
            </div>
            <div className='flex flex-col gap-1.5'>
              {LEGAL.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className='block text-white/60 text-sm font-normal leading-tight hover:text-white transition-colors'
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: primary + secondary */}
          <div className='flex flex-col md:flex-row md:justify-between gap-10 md:gap-12 md:flex-[4]'>
            <div className='flex flex-col gap-2'>
              {PRIMARY_LINKS.map((p) => (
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
              {/* Blog: en desktop vive con las redes (col. izq.); en mobile esa
                  columna está oculta, así que lo mostramos acá al final. */}
              <Link
                to='/blog'
                onClick={closeIfOpen}
                className='md:hidden block text-white font-normal leading-snug tracking-tight hover:opacity-70 transition-opacity'
                style={{ fontSize: 'clamp(1rem, 1.75vw, 1.375rem)' }}
              >
                Blog
              </Link>
            </div>
            <div className='hidden md:flex flex-col gap-1.5'>
              {SECONDARY_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className='block text-white text-xl font-normal leading-tight hover:opacity-60 transition-opacity'
                >
                  {s.label}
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
