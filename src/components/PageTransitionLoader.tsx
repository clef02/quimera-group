import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import gsap from 'gsap'

interface PageTransitionLoaderProps {
  onComplete?: () => void
}

const PAGE_TITLES: Record<string, string> = {
  '/': 'Marketing',
  '/servicios': 'Servicios',
  '/proyectos': 'Proyectos',
  '/nosotros': 'Nosotros',
  '/contacto': 'Contacto',
}

export const PageTransitionLoader = ({ onComplete }: PageTransitionLoaderProps) => {
  const location = useLocation()
  const subtitle = PAGE_TITLES[location.pathname] ?? 'Marketing'

  const [visible, setVisible] = useState(true)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!wrapperRef.current || !textRef.current) return

    const tl = gsap.timeline()

    // 1. QUIMERA aparece desde abajo (slide-up + fade)
    tl.fromTo(
      textRef.current,
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out' },
    )

    // 2. Hold breve para que se lea
    tl.to({}, { duration: 0.35 })

    // 3. Todo el panel sube (rojo + texto juntos)
    tl.to(wrapperRef.current, {
      y: '-100%',
      duration: 0.85,
      ease: 'expo.inOut',
      onComplete: () => {
        setVisible(false)
        if (onComplete) onComplete()
      },
    })

    return () => {
      tl.kill()
    }
  }, [onComplete])

  if (!visible) return null

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#83C400',
        willChange: 'transform',
        pointerEvents: 'none',
      }}
    >
      <div
        ref={textRef}
        className='absolute inset-0 flex flex-col items-center justify-center gap-1'
        style={{ willChange: 'transform, opacity' }}
      >
        <h1
          className='title leading-none'
          style={{
            fontSize: 'clamp(3rem, 9vw, 9rem)',
            letterSpacing: '-0.04em',
            color: '#F2EDE0',
          }}
        >
          QUIMERA
        </h1>
        <span
          className='title uppercase'
          style={{
            fontSize: 'clamp(0.75rem, 1vw, 1rem)',
            letterSpacing: '0.4em',
            color: '#F2EDE0',
            opacity: 0.85,
          }}
        >
          {subtitle}
        </span>
      </div>
    </div>
  )
}
