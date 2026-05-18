import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'

interface FloatingImage {
  src: string
  label: string
}

interface PageHeroProps {
  /** Texto fantasma gigante de fondo (ej: "SERVICIOS", "PROYECTOS") */
  ghostText: string
  /** Eyebrow izquierdo top (ej: "Catálogo · 5 servicios") */
  eyebrowLeft: string
  /** Eyebrow derecho top (ej: "Bolivia · LATAM") */
  eyebrowRight?: string
  /** Línea 1 del título — blanco (siempre presente) */
  titleLine1: string
  /** Línea 2 opcional — verde */
  titleLine2?: string
  /** Línea 3 opcional — blanco */
  titleLine3?: string
  /** Hasta 3 imágenes flotantes inclinadas con sus labels (si pasás video, se ignora) */
  floatingImages?: FloatingImage[]
  /** Video grande en el lado derecho (toma prioridad sobre floatingImages) */
  video?: { src: string; label?: string }
  /** Subtítulo bottom-left */
  subtitle: string
  /** Texto del CTA bottom-right */
  ctaText: string
  /** Href del CTA */
  ctaHref?: string
  /** Items del marquee inferior */
  marqueeItems: string[]
}

const splitText = (text: string, baseDelay: number) =>
  text.split('').map((c, i) => (
    <motion.span
      key={i}
      className='inline-block'
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.7,
        delay: baseDelay + i * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {c === ' ' ? ' ' : c}
    </motion.span>
  ))

const FLOATING_POSITIONS = [
  { className: 'top-0 right-0', rotate: 6, initialRotate: 20, delay: 0.6 },
  { className: 'top-32 right-36', rotate: -4, initialRotate: -20, delay: 0.85 },
  { className: 'bottom-0 right-12', rotate: 8, initialRotate: 25, delay: 1.1 },
]

export const PageHero = ({
  ghostText,
  eyebrowLeft,
  eyebrowRight,
  titleLine1,
  titleLine2,
  titleLine3,
  floatingImages = [],
  video,
  subtitle,
  ctaText,
  ctaHref = '#contacto',
  marqueeItems,
}: PageHeroProps) => {
  // Construir líneas dinámicamente (1, 2 o 3 líneas)
  const lines: Array<{ text: string; color: 'white' | 'green' }> = [
    { text: titleLine1, color: 'white' },
    ...(titleLine2 ? [{ text: titleLine2, color: 'green' as const }] : []),
    ...(titleLine3 ? [{ text: titleLine3, color: 'white' as const }] : []),
  ]

  // Delays acumulados por línea
  let acc = 0
  const linesWithDelays = lines.map((line, i) => {
    const baseDelay = 0.1 + acc * 0.04 + i * 0.1
    acc += line.text.length
    return { ...line, baseDelay }
  })

  // Delays para el punto final y el CTA
  const dotDelay = 0.1 + acc * 0.04 + lines.length * 0.1
  const ctaDelay = dotDelay + 0.4
  // Si la última línea es verde, el punto se ve mejor en blanco
  const lastLineIsGreen = lines[lines.length - 1].color === 'green'
  const dotColorClass = lastLineIsGreen ? 'text-white' : 'text-[#83C400]'

  return (
    <section className='relative min-h-screen flex flex-col overflow-hidden'>

      {/* Video de fondo (si se pasa) */}
      {video && (
        <div className='absolute inset-0 z-0 overflow-hidden'>
          <video
            src={video.src}
            autoPlay
            loop
            muted
            playsInline
            className='w-full h-full object-cover'
          />
          {/* Overlay oscuro para legibilidad */}
          <div className='absolute inset-0 bg-black/65'></div>
          {/* Gradiente extra abajo para contraste con CTA */}
          <div className='absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent'></div>
        </div>
      )}

      {/* Ghost background text (solo si NO hay video) */}
      {!video && (
        <div className='absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden'>
          <motion.h1
            className='text-white/4 font-black title uppercase whitespace-nowrap'
            style={{ fontSize: '30vw', lineHeight: 0.8, letterSpacing: '-0.02em' }}
            initial={{ scale: 1.15, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {ghostText}
          </motion.h1>
        </div>
      )}

      {/* Glow lateral */}
      <div className='absolute top-1/3 -right-32 w-[50vw] h-[50vw] bg-[#83C400]/15 rounded-full blur-[180px] pointer-events-none z-1'></div>

      {/* Top meta bar */}
      <motion.div
        className='relative z-10 flex justify-between items-center px-6 md:px-12 lg:px-16 pt-32'
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <div className='flex items-center gap-3'>
          <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
          <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>{eyebrowLeft}</span>
        </div>
        {eyebrowRight && (
          <span className='text-white/30 text-[11px] tracking-[0.3em] uppercase hidden md:inline'>
            {eyebrowRight}
          </span>
        )}
      </motion.div>

      {/* Stack imágenes flotantes — top-right (solo si NO hay video) */}
      {!video && floatingImages.length > 0 && (
        <div className='absolute top-40 right-16 w-96 h-105 hidden lg:block z-10'>
          {floatingImages.slice(0, 3).map((img, i) => {
            const pos = FLOATING_POSITIONS[i]
            return (
              <motion.div
                key={i}
                className={`absolute ${pos.className} w-44 h-56 rounded-2xl overflow-hidden shadow-2xl border border-white/10`}
                style={{ rotate: pos.rotate }}
                initial={{ opacity: 0, y: 60, rotate: pos.initialRotate }}
                animate={{ opacity: 1, y: 0, rotate: pos.rotate }}
                transition={{ duration: 0.9, delay: pos.delay, ease: [0.16, 1, 0.3, 1] }}
              >
                <img src={img.src} className='w-full h-full object-cover' alt='' />
                <div className='absolute inset-0 bg-linear-to-t from-black/60 to-transparent'></div>
                <span className='absolute bottom-3 left-3 text-white text-[10px] title tracking-widest'>
                  {img.label}
                </span>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Spacer flexible — empuja el contenido hacia abajo */}
      <div className='flex-1'></div>

      {/* Bottom-left: TÍTULO + SUBTÍTULO en bloque izquierdo, CTA a la derecha */}
      <div className='relative z-10 px-6 md:px-12 lg:px-16 pb-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10'>
        {/* Bloque izquierdo: título + subtítulo */}
        <div className='flex flex-col items-start gap-6 max-w-5xl'>
          <h1
            className='title uppercase leading-[0.85] text-white text-left'
            style={{ fontSize: 'clamp(2.25rem, 7vw, 8rem)' }}
          >
            {linesWithDelays.map((line, i) => {
              const isLast = i === linesWithDelays.length - 1
              return (
                <span
                  key={i}
                  className={`block ${line.color === 'green' ? 'text-[#83C400]' : ''}`}
                >
                  {splitText(line.text, line.baseDelay)}
                  {isLast && (
                    <motion.span
                      className={`inline-block ${dotColorClass}`}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: dotDelay, ease: [0.34, 1.56, 0.64, 1] }}
                    >
                      .
                    </motion.span>
                  )}
                </span>
              )
            })}
          </h1>

          <motion.p
            className='text-white/70 text-base max-w-md leading-relaxed whitespace-pre-line'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: ctaDelay }}
          >
            {subtitle}
          </motion.p>
        </div>

        {/* CTA a la derecha (counterweight) */}
        <motion.a
          href={ctaHref}
          className='group inline-flex items-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-4 pl-6 pr-2 rounded-full transition-colors text-sm shrink-0 self-start lg:self-end'
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: ctaDelay + 0.15 }}
        >
          <span>{ctaText}</span>
          <span className='w-9 h-9 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
            <ArrowRight className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors' strokeWidth={2.5} />
          </span>
        </motion.a>
      </div>

      {/* Marquee inferior */}
      <div className='relative z-10 border-t border-white/10 py-6 overflow-hidden'>
        <div className='pointer-events-none absolute left-0 top-0 h-full w-32 bg-linear-to-r from-[#050505] to-transparent z-10'></div>
        <div className='pointer-events-none absolute right-0 top-0 h-full w-32 bg-linear-to-l from-[#050505] to-transparent z-10'></div>
        <div className='scroll-left flex items-center gap-12 w-max'>
          {[...Array(3)].map((_, g) => (
            <div key={g} className='flex items-center gap-12 pr-12'>
              {marqueeItems.map((s, i) => (
                <div key={i} className='flex items-center gap-12'>
                  <span className='text-white/80 title text-2xl uppercase whitespace-nowrap'>{s}</span>
                  <span className='w-2 h-2 rounded-full bg-[#83C400] shrink-0'></span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
