import { useEffect, useRef, useState } from "react"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { ProjectSheet, type Project } from "../components/ProjectSheet"
import { motion, AnimatePresence } from "motion/react"
import { X } from "lucide-react"
import { CtaButton } from "../components/CtaButton"
import { asset } from "../utils/asset"
import { projects, categories, adsGallery } from "../data/projects"
import { fetchProjects, resolveImage } from "../lib/blogApi"

export const ProyectosPage = () => {
  const [active, setActive] = useState('Todos')
  const [selected, setSelected] = useState<Project | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)
  // Proyectos que sube el admin desde el panel (se muestran junto a los estáticos).
  const [apiProjects, setApiProjects] = useState<Project[]>([])
  const gridRef = useRef<HTMLDivElement>(null)

  // Trae los proyectos de la API y resuelve las rutas de media (/uploads → backend).
  useEffect(() => {
    fetchProjects()
      .then((list) => {
        setApiProjects(
          list.map((p) => ({
            title: p.title,
            year: p.year,
            category: p.category,
            image: resolveImage(p.image),
            description: p.description || undefined,
            url: p.url || undefined,
            links: p.links && p.links.length ? p.links : undefined,
            gallery: p.gallery && p.gallery.length ? p.gallery.map(resolveImage) : undefined,
            videos: p.videos && p.videos.length ? p.videos.map(resolveImage) : undefined,
          })),
        )
      })
      .catch(() => { /* si el backend no responde, quedan solo los estáticos */ })
  }, [])

  // Cierra el lightbox con tecla Escape
  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  // Pausa los videos del grid mientras el sheet está abierto y los retoma al cerrar
  useEffect(() => {
    if (!gridRef.current) return
    const videos = gridRef.current.querySelectorAll('video')
    if (selected) {
      videos.forEach((v) => v.pause())
    } else {
      videos.forEach((v) => { void v.play().catch(() => {}) })
    }
  }, [selected])

  // Los proyectos del panel van primero (trabajos más recientes), luego los estáticos.
  const allProjects = [...apiProjects, ...projects]
  const filtered = active === 'Todos'
    ? allProjects
    : allProjects.filter((p) => p.category === active)

  return (
    <>
      <PageMeta
        title='Proyectos | Quimera Group'
        description='Casos reales de marcas que escalaron con nuestra metodología. Resultados, estrategia y ejecución sobre la mesa.'
        path='/proyectos'
      />
      <Navbar />
      <div className='bg-[#050505] text-white grain relative overflow-clip min-h-screen'>

        {/* Glows ambientales verdes */}
        <div className='absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[28%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>
        <div className='absolute top-[50%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[72%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[90%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[170px] pointer-events-none'></div>

        {/* ========== HEADER ========== */}
        <section className='px-6 md:px-12 lg:px-16 pt-32 md:pt-40 pb-16'>
          <motion.div
            className='flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-14'
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1
              className='title uppercase leading-[0.85] text-white'
              style={{ fontSize: 'clamp(4rem, 12vw, 14rem)' }}
            >
              Proyectos<span className='text-[#83C400]'>.</span>
            </h1>
            <p className='text-white/60 text-sm max-w-xs leading-relaxed md:text-right'>
              Desde branding hasta sistemas digitales, cada proyecto está diseñado para generar impacto medible.
            </p>
          </motion.div>

          {/* Filter pills */}
          <motion.div
            className='flex flex-wrap gap-2'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`px-5 py-2 rounded-full text-sm transition-all ${
                  active === cat
                    ? 'bg-[#83C400] text-black font-semibold'
                    : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        </section>

        {/* ========== PROJECTS GRID ========== */}
        <section className='px-6 md:px-12 lg:px-16 pb-24 md:pb-32'>
          {active === 'Anuncios' ? (
            <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'>
              {adsGallery.map((src, i) => (
                <motion.button
                  key={src}
                  type='button'
                  onClick={() => setLightbox(src)}
                  data-cursor='ver'
                  className='relative rounded-xl overflow-hidden aspect-square group cursor-pointer'
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                >
                  <img
                    src={src}
                    alt={`Anuncio ${i + 1}`}
                    loading='lazy'
                    decoding='async'
                    className='absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105'
                  />
                </motion.button>
              ))}
            </div>
          ) : (
          <div ref={gridRef} className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
            {filtered.map((p, i) => (
              <motion.button
                key={`${p.title}-${p.category}-${active}`}
                type='button'
                onClick={() => setSelected(p)}
                data-cursor='ver'
                className='relative rounded-2xl overflow-hidden group cursor-pointer block text-left w-full'
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
              >
                {p.videos && p.videos.length > 0 ? (
                  <video
                    src={p.videos[0]}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload='metadata'
                    className='block w-full h-105 md:h-130 object-cover transition-transform duration-700 group-hover:scale-105'
                  />
                ) : (
                  <img
                    src={p.image}
                    alt={p.title}
                    loading='lazy'
                    decoding='async'
                    className='block w-full h-auto transition-transform duration-700 group-hover:scale-105'
                  />
                )}
                <div className='absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent'></div>

                {/* Categoría top-left */}
                <div className='absolute top-6 left-6'>
                  <span className='text-white/80 text-xs bg-black/40 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 uppercase tracking-widest'>
                    {p.category}
                  </span>
                </div>

                {/* Bottom info */}
                <div className='absolute bottom-6 left-6 right-6'>
                  <div className='flex flex-col gap-1'>
                    <h3 className='text-white text-3xl title uppercase leading-none'>
                      {p.title}
                    </h3>
                    <span className='text-white/60 text-xs tracking-widest'>{p.year}</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          )}
        </section>

        {/* ========== CTA FINAL — estilo home ========== */}
        <section id='contacto' className='w-full px-4 md:px-8 pb-8'>
          <motion.div
            className='relative w-full rounded-3xl overflow-hidden min-h-[60vh] md:min-h-[90vh]'
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            {/* Video de fondo */}
            <video
              src={asset('src/assets/ttecnologico.mp4')}
              autoPlay
              loop
              muted
              playsInline
              preload='metadata'
              className='absolute inset-0 w-full h-full object-cover'
            />
            <div className='absolute inset-0 bg-black/55'></div>

            {/* Texto + CTA — apilados en mobile, esquinas opuestas en desktop */}
            <div className='absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 md:p-14 md:flex-row md:items-end md:justify-between'>
              <div>
                <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>Contacta con nosotros</span>
                <h2 className='text-white title uppercase leading-[0.9] mt-3' style={{ fontSize: 'clamp(3rem, 7vw, 8rem)' }}>
                  Haz que el tuyo<br />cobre vida
                </h2>
              </div>

              <CtaButton href='#contacto' className='w-fit shrink-0'>
                Empezá tu proyecto
              </CtaButton>
            </div>
          </motion.div>
        </section>

        <FooterHome />
      </div>

      {/* Bottom sheet con la descripción del proyecto + link a la web */}
      <ProjectSheet project={selected} onClose={() => setSelected(null)} />

      {/* Lightbox para ver imágenes de anuncios en grande */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className='fixed inset-0 z-100 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 cursor-zoom-out'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightbox(null)}
          >
            <button
              type='button'
              onClick={() => setLightbox(null)}
              className='absolute top-5 right-5 md:top-8 md:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5' />
            </button>
            <motion.img
              src={lightbox}
              alt='Anuncio ampliado'
              className='max-w-full max-h-full object-contain rounded-lg cursor-default'
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
