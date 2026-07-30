import { useEffect, useRef, useSyncExternalStore } from 'react'
import gsap from 'gsap'

// Solo en dispositivos que tengan un mouse/trackpad disponible — no en mobile/touch puro.
// Usamos any-hover/any-pointer (no hover/pointer) para que un laptop táctil con trackpad
// siga mostrando el cursor, aunque su puntero primario sea touch.
const POINTER_QUERY = '(any-hover: hover) and (any-pointer: fine)'

const subscribeToPointer = (onChange: () => void) => {
  const mq = window.matchMedia(POINTER_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

const hasFinePointer = () => window.matchMedia(POINTER_QUERY).matches

// Durante el pre-render no hay window: se asume que no hay mouse y el cursor
// custom no sale en el HTML estático. En el browser se recalcula al montar.
const hasFinePointerOnServer = () => false

export const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const verRef = useRef<HTMLDivElement>(null)

  // useSyncExternalStore y no useState+useEffect: matchMedia es un sistema
  // externo con suscripción propia. Además de sacar el setState del efecto,
  // ahora reacciona si el usuario enchufa o desenchufa un mouse en caliente —
  // antes el valor se leía una sola vez al montar y quedaba congelado.
  const enabled = useSyncExternalStore(
    subscribeToPointer,
    hasFinePointer,
    hasFinePointerOnServer,
  )

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current
    const ring = ringRef.current
    const ver = verRef.current
    if (!dot || !ring || !ver) return

    gsap.set([dot, ring, ver], { xPercent: -50, yPercent: -50 })

    let isCardMode = false
    let isLinkMode = false

    const enterCard = () => {
      isCardMode = true
      gsap.to(ver, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.5)' })
      gsap.to(dot, { scale: 0, duration: 0.2 })
      gsap.to(ring, { scale: 0, opacity: 0, duration: 0.2 })
    }

    const leaveCard = () => {
      isCardMode = false
      gsap.to(ver, { scale: 0, opacity: 0, duration: 0.25, ease: 'power2.in' })
      gsap.to(dot, { scale: 1, duration: 0.25 })
      gsap.to(ring, { scale: 1, opacity: 1, borderColor: 'rgba(255,255,255,0.5)', duration: 0.3 })
    }

    const enterLink = () => {
      isLinkMode = true
      gsap.to(ring, { scale: 2, borderColor: '#83C400', duration: 0.3, ease: 'power2.out' })
      gsap.to(dot, { scale: 0, duration: 0.2 })
    }

    const leaveLink = () => {
      isLinkMode = false
      gsap.to(ring, { scale: 1, borderColor: 'rgba(255,255,255,0.5)', duration: 0.3, ease: 'power2.out' })
      gsap.to(dot, { scale: 1, duration: 0.2 })
    }

    const onMove = (e: MouseEvent) => {
      gsap.to(dot, { x: e.clientX, y: e.clientY, duration: 0.08, ease: 'none' })
      gsap.to(ring, { x: e.clientX, y: e.clientY, duration: 0.35, ease: 'power2.out' })
      gsap.to(ver, { x: e.clientX, y: e.clientY, duration: 0.25, ease: 'power2.out' })

      const target = e.target as HTMLElement
      const overCard = !!target.closest('[data-cursor="ver"]')
      const overLink = !overCard && !!(target.closest('a') || target.closest('button'))

      if (overCard && !isCardMode) enterCard()
      else if (!overCard && isCardMode) leaveCard()

      if (!isCardMode) {
        if (overLink && !isLinkMode) enterLink()
        else if (!overLink && isLinkMode) leaveLink()
      }
    }

    const onMouseDown = () => {
      if (!isCardMode) gsap.to(ring, { scale: isLinkMode ? 1.6 : 0.8, duration: 0.1 })
    }
    const onMouseUp = () => {
      if (!isCardMode) gsap.to(ring, { scale: isLinkMode ? 2 : 1, duration: 0.15 })
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div
        ref={dotRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '8px', height: '8px',
          backgroundColor: '#83C400',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
        }}
      />
      <div
        ref={ringRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '36px', height: '36px',
          border: '1.5px solid rgba(255,255,255,0.5)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
        }}
      />
      <div
        ref={verRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '90px', height: '90px',
          backgroundColor: 'white',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0,
        }}
      >
        <span style={{
          fontFamily: '"Bebas Neue", sans-serif',
          fontSize: '22px',
          color: '#050505',
          letterSpacing: '0.05em',
          userSelect: 'none',
        }}>
          Ver
        </span>
      </div>
    </>
  )
}
