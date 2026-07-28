import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface IntroLoaderProps {
  onComplete?: () => void
  fast?: boolean
}

export const IntroLoader = ({ onComplete, fast = false }: IntroLoaderProps) => {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)
  const preloaderRef = useRef<HTMLDivElement>(null)
  const revealerRef = useRef<HTMLDivElement>(null)
  const line1Ref = useRef<HTMLSpanElement>(null)
  const line2Ref = useRef<HTMLSpanElement>(null)
  const counterLineRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!preloaderRef.current || !revealerRef.current) return

    const tl = gsap.timeline()

    const linesDelay = fast ? 0.3 : 1
    const linesStagger = fast ? 0.05 : 0.075
    const linesDur = fast ? 0.6 : 1

    const revStep1 = fast ? 0.45 : 0.75
    const revStep2 = fast ? 0.6 : 1
    const revStep3 = fast ? 0.45 : 0.75
    const revStep4 = fast ? 0.3 : 0.5
    const revStep5 = fast ? 0.6 : 1
    const exitDur = fast ? 0.85 : 1.25

    // Counter — saltos aleatorios estilo glitch hasta 100
    // En rápido llega a 100 antes de la salida (~2.5s); si no, se corta en 98.
    const counterDuration = fast ? 1.8 : 4.5
    const counterDelay = fast ? 0.4 : 2
    const counterStartTime = Date.now() + counterDelay * 1000
    let currentValue = 0
    let counterTimeoutId: ReturnType<typeof setTimeout> | null = null

    const updateCounter = () => {
      const now = Date.now()
      const elapsed = now - counterStartTime
      const totalMs = counterDuration * 1000

      if (currentValue < 100 && elapsed < totalMs) {
        const progress = elapsed / totalMs
        const target = Math.floor(progress * 100)
        const jump = Math.floor(Math.random() * 25) + 5
        currentValue = Math.min(currentValue + jump, target, 100)
        setCount(currentValue)
        counterTimeoutId = setTimeout(updateCounter, 200 + Math.random() * 100)
      } else {
        setCount(100)
      }
    }

    const counterStarter = setTimeout(updateCounter, counterDelay * 1000)

    // Líneas suben (translateY 100% → 0)
    tl.to([line1Ref.current, line2Ref.current, counterLineRef.current], {
      y: '0%',
      duration: linesDur,
      stagger: linesStagger,
      ease: 'power3.out',
      delay: linesDelay,
    })

    // Revealer escala por pasos: 0 → 0.1 → 0.25 → 0.5 → 0.75 → 1
    tl.to(
      revealerRef.current,
      { scale: 0.1, duration: revStep1, ease: 'power2.out' },
      '<',
    )
      .to(revealerRef.current, {
        scale: 0.25,
        duration: revStep2,
        ease: 'power3.out',
      })
      .to(revealerRef.current, {
        scale: 0.5,
        duration: revStep3,
        ease: 'power3.out',
      })
      .to(revealerRef.current, {
        scale: 0.75,
        duration: revStep4,
        ease: 'power2.out',
      })
      .to(revealerRef.current, {
        scale: 1,
        duration: revStep5,
        ease: 'power3.out',
      })
      // Salida del preloader vía clip-path desde arriba
      .to(
        preloaderRef.current,
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          duration: exitDur,
          ease: 'power3.out',
          onComplete: () => {
            setVisible(false)
            if (onComplete) onComplete()
          },
        },
        '-=1',
      )

    return () => {
      tl.kill()
      clearTimeout(counterStarter)
      if (counterTimeoutId) clearTimeout(counterTimeoutId)
    }
  }, [fast, onComplete])

  if (!visible) return null

  return (
    <div
      ref={preloaderRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100svh',
        display: 'flex',
        alignItems: 'center',
        padding: '2rem',
        backgroundColor: '#050505',
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        willChange: 'clip-path',
        overflow: 'hidden',
        zIndex: 100000,
        pointerEvents: 'none',
        gap: '2rem',
      }}
      className='flex-col md:flex-row'
    >
      {/* Revealer cuadrado verde — escala desde el centro */}
      <div
        ref={revealerRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) scale(0)',
          width: '100%',
          aspectRatio: 1,
          backgroundColor: '#83C400',
          willChange: 'transform',
          zIndex: 2,
        }}
      />

      {/* Columnas de copy */}
      <div className='flex flex-col md:flex-row flex-1 gap-8 md:gap-4 relative z-1 items-center md:items-stretch'>
        <div className='flex-1 flex items-center md:items-start'>
          <p
            className='text-[#F2EDE0] uppercase leading-none w-full md:w-3/4 text-center md:text-left'
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: '0.8rem',
              letterSpacing: '-0.0125rem',
              overflow: 'hidden',
            }}
          >
            <span
              ref={line1Ref}
              className='inline-block'
              style={{ transform: 'translateY(100%)', willChange: 'transform' }}
            >
              Marketing, automatización y desarrollo cuidadosamente diseñados para escalar tu negocio.
            </span>
          </p>
        </div>
        <div className='flex-1 flex items-center md:items-start'>
          <p
            className='text-[#F2EDE0] uppercase leading-none w-full md:w-3/4 text-center md:text-left'
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: '0.8rem',
              letterSpacing: '-0.0125rem',
              overflow: 'hidden',
            }}
          >
            <span
              ref={line2Ref}
              className='inline-block'
              style={{ transform: 'translateY(100%)', willChange: 'transform' }}
            >
              Sistemas que generan clientes nuevos, ventas y horas recuperadas para tu equipo.
            </span>
          </p>
        </div>
      </div>

      {/* Counter */}
      <div className='flex-1 flex justify-center md:justify-end items-center md:items-start relative z-1'>
        <p
          className='text-[#F2EDE0] uppercase leading-none tabular-nums'
          style={{
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '0.8rem',
            letterSpacing: '-0.0125rem',
            overflow: 'hidden',
          }}
        >
          <span
            ref={counterLineRef}
            className='inline-block'
            style={{ transform: 'translateY(100%)', willChange: 'transform' }}
          >
            {String(count).padStart(2, '0')}
          </span>
        </p>
      </div>
    </div>
  )
}
