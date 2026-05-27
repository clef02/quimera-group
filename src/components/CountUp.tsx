import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface CountUpProps {
  /** Valor final, puede incluir prefijo/sufijo no numérico: "+50", "12", "3", "98%" */
  value: string
  /** Duración de la animación en segundos */
  duration?: number
  /** Retraso antes de empezar, en segundos */
  delay?: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Anima un número desde 0 hasta su valor final cuando entra en viewport.
 * Conserva prefijos/sufijos no numéricos (ej: "+50" anima 0→50 manteniendo el "+").
 *
 * Usa IntersectionObserver nativo (no motion.useInView) — más predecible y con
 * un failsafe que snappea al valor final si por algún motivo la intersección no
 * dispara (race conditions con Lenis, scroll en contenedores transformados, etc).
 * Antes el componente se quedaba renderizando "0" indefinidamente cuando algo
 * impedía la detección, mostrando contadores en cero al usuario.
 */
export const CountUp = ({ value, duration = 2, delay = 0, className, style }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null)

  const match = value.match(/^(\D*)(\d+)(\D*)$/)
  const prefix = match?.[1] ?? ''
  const target = match ? parseInt(match[2], 10) : 0
  const suffix = match?.[3] ?? ''
  const hasMatch = match !== null

  const [display, setDisplay] = useState(hasMatch ? `${prefix}0${suffix}` : value)

  useEffect(() => {
    if (!hasMatch || !ref.current) return

    let started = false
    let tween: gsap.core.Tween | null = null

    const start = () => {
      if (started) return
      started = true
      const obj = { val: 0 }
      tween = gsap.to(obj, {
        val: target,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate: () => setDisplay(`${prefix}${Math.round(obj.val)}${suffix}`),
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start()
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -80px 0px', threshold: 0 },
    )
    observer.observe(ref.current)

    // Failsafe: si pasaron 6s y no disparó, snap al final para no dejar "0" en pantalla.
    const failsafe = window.setTimeout(() => {
      if (!started) setDisplay(`${prefix}${target}${suffix}`)
    }, 6000)

    return () => {
      observer.disconnect()
      tween?.kill()
      window.clearTimeout(failsafe)
    }
  }, [hasMatch, target, prefix, suffix, duration, delay])

  return (
    <span ref={ref} className={className} style={style}>
      {display}
    </span>
  )
}
