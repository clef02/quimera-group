import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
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
 */
export const CountUp = ({ value, duration = 2, delay = 0, className, style }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const match = value.match(/^(\D*)(\d+)(\D*)$/)
  const prefix = match?.[1] ?? ''
  const target = match ? parseInt(match[2], 10) : 0
  const suffix = match?.[3] ?? ''
  const hasMatch = match !== null

  const [display, setDisplay] = useState(hasMatch ? `${prefix}0${suffix}` : value)

  useEffect(() => {
    if (!hasMatch || !inView) return
    const obj = { val: 0 }
    const tween = gsap.to(obj, {
      val: target,
      duration,
      delay,
      ease: 'power2.out',
      onUpdate: () => setDisplay(`${prefix}${Math.round(obj.val)}${suffix}`),
    })
    return () => {
      tween.kill()
    }
  }, [inView, hasMatch, target, prefix, suffix, duration, delay])

  return (
    <span ref={ref} className={className} style={style}>
      {display}
    </span>
  )
}
