import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import gsap from 'gsap'

import photo1 from '../assets/marke1.jpg'
import photo2 from '../assets/tech.jpg'

interface IntroLoaderProps {
  onComplete?: () => void
  fast?: boolean
}

const WORD = 'QUIMERA'

const LoaderContent = ({ count, fast = false }: { count: number; fast?: boolean }) => {
  const cardSpring: [number, number, number, number] = [0.34, 1.56, 0.64, 1]
  const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1]

  // Timing — primero pilan las imágenes, después aparece el texto
  const t = fast
    ? {
        blockRed: 0.1,
        blockGreen: 0.22,
        photo1: 0.36,
        photo2: 0.5,
        textStart: 0.65,
        textStagger: 0.04,
        plus: 0.95,
        badges: 0.7,
      }
    : {
        blockRed: 0.2,
        blockGreen: 0.4,
        photo1: 0.6,
        photo2: 0.8,
        textStart: 1.05,
        textStagger: 0.07,
        plus: 1.7,
        badges: 1.5,
      }

  const dur = fast ? 0.55 : 0.75
  const textDur = fast ? 0.5 : 0.7

  return (
    <div className='absolute inset-0 bg-[#050505] overflow-hidden'>
      {/* Líneas decorativas brutalistas */}
      <div className='absolute top-0 left-0 right-0 h-px bg-white/15' />
      <div className='absolute top-0 right-0 bottom-0 w-px bg-white/15' />

      {/* QUIMERA + subtítulo Marketing — al frente, encima de toda la pila */}
      <div
        className='absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none'
        style={{ zIndex: 8 }}
      >
        <h1
          className='title flex leading-none'
          style={{
            fontSize: 'clamp(2.5rem, 15vw, 22rem)',
            letterSpacing: '-0.04em',
            color: '#F2EDE0',
          }}
        >
          {WORD.split('').map((char, i) => (
            <span key={i} className='inline-block overflow-hidden'>
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{
                  delay: t.textStart + i * t.textStagger,
                  duration: textDur,
                  ease: smoothEase,
                }}
                className='inline-block'
              >
                {char}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{
            delay: t.textStart + WORD.length * t.textStagger + 0.1,
            duration: 0.5,
            ease: smoothEase,
          }}
          className='title uppercase'
          style={{
            fontSize: 'clamp(0.75rem, 1vw, 1rem)',
            letterSpacing: '0.4em',
            color: '#F2EDE0',
          }}
        >
          Marketing
        </motion.span>
      </div>

      {/* Pila de cards — DECK estilo magazine, todas tightly centered en el medio */}
      <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
        <div className='relative w-[min(52vw,260px)] h-[min(34vh,320px)] md:w-[min(28vw,300px)] md:h-[min(56vh,420px)]'>
          {/* Card 1 — green block, capa de fondo del stack */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0, rotate: 0, x: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: -7, x: -12, y: 5 }}
            transition={{ delay: t.blockRed, duration: dur, ease: cardSpring }}
            className='absolute inset-0 shadow-2xl shadow-black/50'
            style={{ background: '#83C400', zIndex: 2, transformOrigin: 'center' }}
          />

          {/* Card 2 — block oscuro como contrasplate sutil */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0, rotate: 0, x: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: 5, x: 14, y: -4 }}
            transition={{ delay: t.blockGreen, duration: dur, ease: cardSpring }}
            className='absolute inset-0 shadow-2xl shadow-black/50'
            style={{ background: '#1A1A1A', zIndex: 3, transformOrigin: 'center' }}
          />

          {/* Card 3 — Foto 1 (equipo), medio del stack */}
          <motion.img
            src={photo1}
            alt=''
            initial={{ scale: 0.3, opacity: 0, rotate: 0, x: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: 4, x: 6, y: 8 }}
            transition={{ delay: t.photo1, duration: dur, ease: cardSpring }}
            className='absolute inset-0 object-cover shadow-2xl shadow-black/60'
            style={{
              zIndex: 4,
              transformOrigin: 'center',
              filter: 'brightness(0.7) contrast(1.15) saturate(0.95)',
            }}
          />

          {/* Card 4 — green block chiquito, asoma como acento Quimera */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0, rotate: 0, x: 0, y: 0 }}
            animate={{ scale: 0.45, opacity: 1, rotate: -12, x: -55, y: 80 }}
            transition={{ delay: t.plus - 0.1, duration: dur, ease: cardSpring }}
            className='absolute inset-0 shadow-2xl shadow-black/40'
            style={{ background: '#83C400', zIndex: 5, transformOrigin: 'center' }}
          />

          {/* Card 5 — Foto 2, top del stack */}
          <motion.img
            src={photo2}
            alt=''
            initial={{ scale: 0.3, opacity: 0, rotate: 0, x: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: -4, x: 4, y: -4 }}
            transition={{ delay: t.photo2, duration: dur, ease: cardSpring }}
            className='absolute inset-0 object-cover shadow-2xl shadow-black/60'
            style={{
              zIndex: 6,
              transformOrigin: 'center',
              filter: 'brightness(0.7) contrast(1.15) saturate(0.95)',
            }}
          />

          {/* "++" detalle, encima del stack */}
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: t.plus, duration: 0.4, ease: cardSpring }}
            className='absolute text-white title leading-none'
            style={{
              bottom: '14%',
              right: '22%',
              fontSize: '1.6rem',
              zIndex: 7,
              letterSpacing: '-0.1em',
            }}
          >
            ++
          </motion.div>
        </div>
      </div>

      {/* Counter — top right */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className='absolute top-6 right-6 md:top-12 md:right-12 text-white tabular-nums title leading-none'
        style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.5rem)', zIndex: 10 }}
      >
        {String(count).padStart(3, '0')}
      </motion.div>

      {/* Trademark — bottom right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: t.badges, duration: 0.4 }}
        className='absolute bottom-6 right-6 md:bottom-12 md:right-12 text-white/40 text-[9px] md:text-[10px] tracking-[0.25em] md:tracking-[0.35em] uppercase'
        style={{ zIndex: 10 }}
      >
        Quimera · 2026 ®
      </motion.div>

      {/* Status — bottom left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: t.badges, duration: 0.4 }}
        className='absolute bottom-6 left-6 md:bottom-12 md:left-12 flex items-center gap-2 text-white/40 text-[9px] md:text-[10px] tracking-[0.25em] md:tracking-[0.35em] uppercase'
        style={{ zIndex: 10 }}
      >
        <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse' />
        <span>Cargando</span>
      </motion.div>
    </div>
  )
}

export const IntroLoader = ({ onComplete, fast = false }: IntroLoaderProps) => {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)
  const topRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!topRef.current || !bottomRef.current) return

    const COUNTER_DURATION = fast ? 1.0 : 2.3
    const COUNTER_START_DELAY = fast ? 0.2 : 0.5
    const HOLD = fast ? 0.2 : 0.4
    const EXIT_DURATION = fast ? 0.55 : 0.9

    const obj = { val: 0 }
    const tl = gsap.timeline()

    tl.to({}, { duration: COUNTER_START_DELAY })

    tl.to(obj, {
      val: 100,
      duration: COUNTER_DURATION,
      ease: 'power2.inOut',
      onUpdate: () => {
        setCount(Math.floor(obj.val))
      },
    })

    tl.to({}, { duration: HOLD })

    tl.to(topRef.current, {
      y: '-100%',
      duration: EXIT_DURATION,
      ease: 'expo.inOut',
    })
    tl.to(
      bottomRef.current,
      {
        y: '100%',
        duration: EXIT_DURATION,
        ease: 'expo.inOut',
        onComplete: () => {
          setVisible(false)
          if (onComplete) onComplete()
        },
      },
      '<',
    )

    return () => {
      tl.kill()
    }
  }, [fast, onComplete])

  if (!visible) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Top half */}
      <div
        ref={topRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50vh',
          overflow: 'hidden',
          willChange: 'transform',
        }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
          <LoaderContent count={count} fast={fast} />
        </div>
      </div>

      {/* Bottom half */}
      <div
        ref={bottomRef}
        style={{
          position: 'absolute',
          top: '50vh',
          left: 0,
          right: 0,
          height: '50vh',
          overflow: 'hidden',
          willChange: 'transform',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50vh',
            left: 0,
            right: 0,
            width: '100%',
            height: '100vh',
          }}
        >
          <LoaderContent count={count} fast={fast} />
        </div>
      </div>
    </div>
  )
}
