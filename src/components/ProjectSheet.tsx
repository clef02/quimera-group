import { useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X, ArrowUpRight } from 'lucide-react'
import { stopLenis, startLenis } from '../animations/SmoothScrollProvider'
import footerLogo from '../assets/footer-logo85 1.png'

export interface Project {
  title: string
  year: string
  category: string
  image: string
  /** Descripción de qué trata el proyecto — se muestra en el sheet */
  description?: string
  /** Link a la web en vivo — si existe, se muestra el botón "Ver la web" */
  url?: string
  /** Varios links — para proyectos con más de una web (botones múltiples en el sheet) */
  links?: { label: string; url: string }[]
  /** Imágenes adicionales — se muestran como galería editorial debajo del hero del sheet */
  gallery?: string[]
  /** Videos del proyecto — para Contenido. 1 video = hero; 2 videos = grid 2-col en el sheet */
  videos?: string[]
}

interface ProjectSheetProps {
  project: Project | null
  onClose: () => void
}

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1]

/**
 * Página de proyecto a pantalla completa que sube desde abajo. Layout
 * editorial: un hero claro y centrado (estilo award/showcase) seguido del
 * bloque con la descripción, los links y la galería — todo sobre fondo
 * claro. Cierra con el botón X o Escape.
 */
export const ProjectSheet = ({ project, onClose }: ProjectSheetProps) => {
  // Cerrar con Escape + congelar el scroll de fondo mientras está abierto.
  // Lenis intercepta la rueda globalmente, así que hay que pausarlo además
  // de bloquear el overflow del body.
  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    stopLenis()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      startLenis()
    }
  }, [project, onClose])

  // Link a la web en vivo — usa la url directa o el primero de links (si hay)
  const primaryUrl = project?.url ?? project?.links?.[0]?.url

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-90 bg-black/55 backdrop-blur-sm'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
            onClick={onClose}
          />

          {/* Página — sube desde abajo y deja ver la web de fondo arriba */}
          <motion.div
            className='fixed inset-x-0 bottom-0 top-12 md:top-16 z-91 flex flex-col overflow-hidden rounded-t-3xl bg-[#f4f4f3] shadow-2xl shadow-black/50'
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 38, stiffness: 340 }}
          >
            {/* Botón cerrar */}
            <button
              onClick={onClose}
              className='absolute top-5 right-5 md:top-7 md:right-7 z-30 w-10 h-10 rounded-full bg-black/5 border border-black/10 flex items-center justify-center text-black/40 hover:text-black hover:bg-black/10 hover:border-black/20 transition-all cursor-pointer'
              aria-label='Cerrar'
            >
              <X className='w-4 h-4' />
            </button>

            {/* Contenido scrolleable — data-lenis-prevent: Lenis ignora la
                rueda acá y deja que el contenedor scrollee nativo */}
            <div className='relative flex-1 overflow-y-auto' data-lenis-prevent>

              {/* ===== BLOQUE CLARO — hero estilo showcase ===== */}
              <div className='bg-[#f4f4f3] text-[#0a0a0a]'>
                <div className='max-w-5xl mx-auto px-6 md:px-10 pt-20 md:pt-28 pb-8 md:pb-12 flex flex-col items-center text-center'>
                  {/* Eyebrow — categoría · año */}
                  <motion.div
                    className='flex items-center gap-3 text-[#0a0a0a]/50 text-xs md:text-sm mb-7 md:mb-9'
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
                  >
                    <span className='uppercase tracking-[0.22em]'>{project.category}</span>
                    <span className='w-1 h-1 rounded-full bg-[#0a0a0a]/30' />
                    <span className='tracking-widest'>{project.year}</span>
                  </motion.div>

                  {/* Título */}
                  <motion.h2
                    className='title uppercase leading-[0.9] text-[#0a0a0a]'
                    style={{ fontSize: 'clamp(3rem, 9vw, 8rem)' }}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: easeOut }}
                  >
                    {project.title}
                    <span className='text-[#83C400]'>.</span>
                  </motion.h2>

                  {/* Badge Quimera */}
                  <motion.div
                    className='flex items-center gap-2.5 mt-6 md:mt-8'
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.42, ease: easeOut }}
                  >
                    <span className='text-[#0a0a0a]/35 text-[11px] uppercase tracking-[0.25em]'>
                      por
                    </span>
                    <img
                      src={footerLogo}
                      alt='Quimera Group'
                      className='h-5 md:h-6 brightness-0'
                    />
                  </motion.div>
                </div>

                {/* Hero — videos (Contenido) en grid responsive, o imagen para los demás.
                    Si el proyecto tiene web en vivo, la imagen es un link con overlay al hover */}
                <motion.div
                  className='px-3 md:px-6 pb-3 md:pb-6'
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.5, ease: easeOut }}
                >
                  {project.videos && project.videos.length > 0 ? (
                    <div
                      className={`grid gap-3 md:gap-6 ${
                        project.videos.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-md mx-auto'
                      }`}
                    >
                      {project.videos.map((src, i) => (
                        <div
                          key={i}
                          className='relative rounded-3xl overflow-hidden bg-[#0a0a0a]'
                        >
                          <video
                            src={src}
                            ref={(el) => {
                              if (el && !el.dataset.muteInit) {
                                el.muted = true
                                el.dataset.muteInit = '1'
                              }
                            }}
                            autoPlay
                            loop
                            playsInline
                            controls
                            className='w-full h-auto block'
                          />
                        </div>
                      ))}
                    </div>
                  ) : primaryUrl ? (
                    <a
                      href={primaryUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='group relative block rounded-3xl overflow-hidden bg-[#0a0a0a]'
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        className='w-full h-auto block transition-transform duration-700 group-hover:scale-[1.03]'
                      />
                      {/* Overlay "Ver proyecto" — aparece al pasar el mouse */}
                      <div className='absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500'>
                        <div className='flex items-center gap-3 translate-y-3 group-hover:translate-y-0 transition-transform duration-500'>
                          <span className='text-white text-sm uppercase tracking-[0.25em]'>Ver proyecto</span>
                          <span className='w-11 h-11 rounded-full bg-[#83C400] flex items-center justify-center'>
                            <ArrowUpRight className='w-4 h-4 text-black' strokeWidth={2.5} />
                          </span>
                        </div>
                      </div>
                    </a>
                  ) : (
                    <div className='relative rounded-3xl overflow-hidden bg-[#0a0a0a]'>
                      <img
                        src={project.image}
                        alt={project.title}
                        className='w-full h-auto block'
                      />
                    </div>
                  )}
                </motion.div>
              </div>

              {/* ===== BLOQUE INFERIOR — marca: descripción, links, galería ===== */}
              <div className='relative bg-[#f4f4f3] text-[#0a0a0a]'>
                <div className='relative max-w-5xl mx-auto px-6 md:px-10 pt-14 md:pt-20 pb-12 md:pb-16 flex flex-col items-center text-center'>
                  {/* Línea de acento */}
                  <motion.div
                    className='w-12 h-0.5 bg-[#83C400] mb-8'
                    initial={{ opacity: 0, scaleX: 0 }}
                    whileInView={{ opacity: 1, scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: easeOut }}
                  />

                  {/* Descripción */}
                  {project.description && (
                    <motion.p
                      className='text-[#0a0a0a]/60 text-lg md:text-xl leading-relaxed mb-10'
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
                    >
                      {project.description}
                    </motion.p>
                  )}

                  {/* CTA — uno o varios links a las webs en vivo */}
                  {project.links && project.links.length > 0 ? (
                    <motion.div
                      className='flex flex-wrap gap-3 justify-center'
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2, ease: easeOut }}
                    >
                      {project.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='group inline-flex items-center gap-3 bg-[#83C400] hover:bg-[#0a0a0a] text-black hover:text-white font-semibold py-2.5 pl-6 pr-2.5 rounded-full transition-colors duration-300'
                        >
                          <span>{link.label}</span>
                          <span className='w-9 h-9 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
                            <ArrowUpRight
                              className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors'
                              strokeWidth={2.5}
                            />
                          </span>
                        </a>
                      ))}
                    </motion.div>
                  ) : project.url ? (
                    <motion.div
                      className='flex flex-col items-center gap-3'
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2, ease: easeOut }}
                    >
                      <a
                        href={project.url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='group inline-flex items-center gap-4 bg-[#83C400] hover:bg-[#0a0a0a] text-black hover:text-white font-semibold py-3 pl-7 pr-3 rounded-full transition-colors duration-300'
                      >
                        <span>Ver la web</span>
                        <span className='w-10 h-10 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
                          <ArrowUpRight
                            className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors'
                            strokeWidth={2.5}
                          />
                        </span>
                      </a>
                      <span className='text-[#0a0a0a]/30 text-xs tracking-widest'>
                        {project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </span>
                    </motion.div>
                  ) : null}
                </div>

                {/* Galería — imágenes adicionales del proyecto */}
                {project.gallery && project.gallery.length > 0 && (
                  <section className='relative max-w-5xl mx-auto px-6 md:px-10 pb-16 md:pb-24'>
                    <div className='flex items-center justify-center gap-4 mb-8'>
                      <span className='h-px w-12 bg-[#0a0a0a]/15' />
                      <span className='text-[#0a0a0a]/40 text-[11px] uppercase tracking-[0.3em]'>
                        Galería
                      </span>
                      <span className='h-px w-12 bg-[#0a0a0a]/15' />
                    </div>
                    <div className='flex flex-col gap-5 md:gap-7'>
                      {project.gallery.map((src, i) => (
                        <motion.div
                          key={i}
                          className='relative rounded-2xl overflow-hidden ring-1 ring-black/10 shadow-xl shadow-black/10'
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-60px' }}
                          transition={{ duration: 0.6, delay: i * 0.1, ease: easeOut }}
                        >
                          <img
                            src={src}
                            alt={`${project.title} — imagen ${i + 2}`}
                            className='w-full h-auto block'
                          />
                          <div className='pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/5' />
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
