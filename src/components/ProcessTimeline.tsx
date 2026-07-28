import { useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, type LucideIcon } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

export interface ProcessStep {
  num: string
  title: string
  desc: string
  icon?: LucideIcon
}

interface ProcessTimelineProps {
  /** Etiqueta superior (se le antepone "// "). */
  eyebrow?: string
  /** Título grande de la columna izquierda (acepta JSX para resaltar palabras). */
  title: ReactNode
  /** Subtítulo opcional debajo del título. */
  description?: string
  /** Pasos del proceso. */
  steps: ProcessStep[]
}

/**
 * Timeline vertical con scroll-driven GSAP:
 *  - la línea verde se rellena a medida que scrolleás (scrub),
 *  - cada nodo se "completa" con un check cuando el scroll lo alcanza,
 *  - las cards entran con fade + slide.
 *
 * La columna izquierda (título) queda sticky en desktop.
 */
export const ProcessTimeline = ({ eyebrow = 'Nuestro proceso', title, description, steps }: ProcessTimelineProps) => {
  const rootRef = useRef<HTMLElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const nodesRef = useRef<HTMLDivElement[]>([])
  const cardsRef = useRef<HTMLDivElement[]>([])

  const addNode = (el: HTMLDivElement | null) => {
    if (el && !nodesRef.current.includes(el)) nodesRef.current.push(el)
  }
  const addCard = (el: HTMLDivElement | null) => {
    if (el && !cardsRef.current.includes(el)) cardsRef.current.push(el)
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Línea verde que se rellena con el scroll
      if (lineRef.current && timelineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 60%',
              end: 'bottom 80%',
              scrub: 1,
            },
          }
        )
      }

      // Cada nodo se completa con un check al alcanzarlo
      nodesRef.current.forEach((node) => {
        const check = node.querySelector('.node-check')
        if (!check) return
        ScrollTrigger.create({
          trigger: node,
          start: 'top 62%',
          onEnter: () => gsap.to(check, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }),
          onLeaveBack: () => gsap.to(check, { opacity: 0, scale: 0.5, duration: 0.3, ease: 'power2.in' }),
        })
      })

      // Entrada de las cards
      cardsRef.current.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 84%', once: true },
          }
        )
      })
    }, rootRef)

    ScrollTrigger.refresh()

    return () => {
      ctx.revert()
      nodesRef.current = []
      cardsRef.current = []
    }
  }, [steps])

  return (
    <section ref={rootRef} className='px-6 md:px-12 lg:px-16 py-14 md:py-20'>
      <div className='grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-20'>
        {/* Izquierda: título sticky */}
        <div className='lg:sticky lg:top-32 self-start flex flex-col gap-6'>
          <span className='text-[#83C400] text-xs tracking-[0.25em] uppercase'>{'// '}{eyebrow}</span>
          <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
            {title}
          </h2>
          {description && (
            <p className='text-white/60 text-base leading-relaxed max-w-sm'>{description}</p>
          )}
        </div>

        {/* Derecha: timeline */}
        <div ref={timelineRef} className='relative'>
          {/* Línea base */}
          <div className='absolute left-5 top-8 bottom-8 w-px bg-white/10'></div>
          {/* Línea de progreso (scroll-driven) */}
          <div ref={lineRef} className='absolute left-5 top-8 bottom-8 w-px bg-[#83C400] origin-top'></div>

          <div className='flex flex-col gap-5 md:gap-6'>
            {steps.map((s, i) => {
              const Icon = s.icon
              return (
                <div key={i} className='relative flex gap-5 md:gap-8 items-start'>
                  {/* Nodo */}
                  <div ref={addNode} className='relative z-10 shrink-0 mt-6 w-10 h-10'>
                    <div className='absolute inset-0 rounded-full border-2 border-white/15 bg-[#050505]'></div>
                    <div className='node-check absolute inset-0 rounded-full bg-[#83C400] flex items-center justify-center opacity-0 scale-50'>
                      <Check className='w-5 h-5 text-black' strokeWidth={3} />
                    </div>
                  </div>

                  {/* Card */}
                  <div
                    ref={addCard}
                    className='group flex-1 rounded-2xl border border-white/10 bg-white/2 p-7 md:p-9 transition-colors duration-500 hover:border-[#83C400]/40 hover:bg-white/4'
                  >
                    <div className='flex items-start justify-between gap-4'>
                      <span className='text-[#83C400] title leading-none' style={{ fontSize: 'clamp(2.25rem, 3.5vw, 3.5rem)' }}>
                        {s.num}
                      </span>
                      {Icon && (
                        <div className='w-11 h-11 rounded-xl border border-[#83C400]/25 bg-[#83C400]/5 flex items-center justify-center shrink-0 group-hover:bg-[#83C400]/10 transition-colors duration-500'>
                          <Icon className='w-5 h-5 text-[#83C400]' strokeWidth={1.5} />
                        </div>
                      )}
                    </div>
                    <h3 className='text-white title uppercase leading-tight mt-5' style={{ fontSize: 'clamp(1.25rem, 2vw, 1.85rem)' }}>
                      {s.title}
                    </h3>
                    <p className='text-white/55 text-sm md:text-base leading-relaxed mt-3 max-w-xl'>{s.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
