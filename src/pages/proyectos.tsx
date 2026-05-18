import { useEffect, useRef, useState } from "react"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { ProjectSheet, type Project } from "../components/ProjectSheet"
import { motion, AnimatePresence } from "motion/react"
import { ArrowUpRight, X } from "lucide-react"
import { asset } from "../utils/asset"

const projects: Project[] = [
  {
    title: 'Quimera Hosting',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/quimerahosting/quimera-hosting.png'),
    description: 'Plataforma de hosting web de Quimera Group. "Crea, publica y escala, sin que el hosting te frene": un sitio con búsqueda y transferencia de dominios, planes claros y un flujo de contratación sin fricción, optimizado para conversión.',
    url: 'https://quimerahosting.com/',
  },
  {
    title: 'Shiba',
    year: '2025',
    category: 'Web',
    image: asset('src/assets/webs/shiva/image.png'),
    description: 'Dos sitios para el grupo Shiba, distribuidor de climatización en Bolivia: IKA y LTR. Cada marca con su identidad propia, sobre una misma base técnica — webs rápidas, optimizadas para conversión por WhatsApp y pensadas para mostrar catálogo y precios sin fricción.',
    links: [
      { label: 'Ver IKA', url: 'https://ika.com.bo/' },
      { label: 'Ver LTR', url: 'https://ltr.com.bo/' },
    ],
    gallery: [
      asset('src/assets/webs/shiva/image2.png'),
    ],
  },
  {
    title: 'Grupo Givera',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/grupogivera/grupogivera.png'),
    description: 'Sitio corporativo para Grupo Givera, empresa con más de 35 años en nutrición vegetal, ingeniería de aplicación y maquinaria agrícola. Diseñamos una web que transmite respaldo científico y técnico, con su catálogo de productos —fertilizantes, bioestimulantes y tratamiento de semillas— presentado sin fricción.',
    url: 'https://grupogivera.com/',
  },
  {
    title: 'Peredo.ai',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/peredo.ai/peredo.png'),
    description: 'Sitio profesional del Dr. Marcelo Peredo, ejecutivo de ciberseguridad, Global CISO y AI Risk Strategist. Una web personal que transmite autoridad: ayuda a gobiernos y empresas a construir infraestructuras digitales seguras, resilientes y preparadas para el futuro.',
    url: 'https://peredo.ai/',
  },
  {
    title: 'Bolecuarg',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/bolecuarg/bolecuarg.png'),
    description: 'Sitio para Bolecuarg, empresa agrícola fundada en 1989 con soluciones integrales para el productor rural: fertilizantes de formulación propia —Blumax, Zincosol— y maquinaria agrícola Bernardin. Una web con tono cercano y técnico —"la tierra habla, nosotros escuchamos"— pensada para transmitir confianza, mostrar el portafolio y priorizar el asesoramiento personalizado.',
    url: 'https://bolecuarg.com/',
  },
  {
    title: 'Natukira',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/natukira/natukira.png'),
    description: 'Sitio para Natukira, marca boliviana de desodorantes naturales para niños y adolescentes. Productos 100% naturales y veganos, libres de disruptores endocrinos, con aromas suaves —naranja, mandarina, rosas—. Una web cálida y dermo-consciente, dirigida a padres que priorizan el cuidado real de la piel de sus hijos.',
    url: 'https://natukira.com/',
  },
  {
    title: 'Talento y Empleabilidad Hub',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/talento/talento.png'),
    description: 'Sitio para Talento y Empleabilidad Hub, consultora boliviana de gestión de talento humano y empleabilidad. Ofrece mentorías, formación profesional, selección de personal y consultoría estratégica en RR. HH. con foco en impacto social, inclusión e igualdad de género. Una web pensada para conectar tanto a profesionales que buscan crecer como a empresas que necesitan optimizar su gestión de talento.',
    url: 'https://talentoyempleabilidadhub.com/',
  },
  {
    title: 'CAMEBOL Santa Cruz',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/camebol/camebol.png'),
    description: 'Sitio para CAMEBOL Santa Cruz, filial de la Cámara de Mujeres Empresarias de Bolivia. Fundada en 2015, agrupa a emprendedoras y empresarias con el objetivo de generar oportunidades, networking, capacitación y visibilidad. Una web institucional que transmite liderazgo femenino, crecimiento sostenible y responsabilidad social, dirigida a asociadas, aliadas estratégicas y la comunidad empresarial cruceña.',
    url: 'https://camebolscz.com/',
  },
  {
    title: 'Victlan',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/vitlan/vitlan.png'),
    description: 'Sitio para Victlan, desarrolladora inmobiliaria con un modelo vertical que integra constructora, desarrolladora e inmobiliaria en un mismo proceso. Una web con estética arquitectónica y editorial que transmite solidez y visión —"Building better ways to live"—: espacios modernos, seguros y diseñados para trascender.',
    url: 'https://victlan.com/',
  },
  {
    title: 'Tu Estilo Favorito',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/tu-estilo-favorito/tu-estilo1.mp4'),
    videos: [
      asset('src/assets/contenido/tu-estilo-favorito/tu-estilo1.mp4'),
      asset('src/assets/contenido/tu-estilo-favorito/tu-estilo2.mp4'),
    ],
  },
  {
    title: 'Shiba',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19.mp4'),
    videos: [
      asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19.mp4'),
      asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19 (1).mp4'),
    ],
  },
  {
    title: 'Servicentro',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20.mp4'),
    videos: [
      asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20.mp4'),
      asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20 (1).mp4'),
    ],
  },
  {
    title: 'Metal Forte',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24.mp4'),
    videos: [
      asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24.mp4'),
      asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24 (1).mp4'),
    ],
  },
  {
    title: 'Rekids',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/rekids/WhatsApp Video 2026-05-15 at 11.25.23.mp4'),
    videos: [
      asset('src/assets/contenido/rekids/WhatsApp Video 2026-05-15 at 11.25.23.mp4'),
    ],
  },
  {
    title: 'Patio Belén',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/patio-belen/WhatsApp Video 2026-05-15 at 11.25.23 (1).mp4'),
    videos: [
      asset('src/assets/contenido/patio-belen/WhatsApp Video 2026-05-15 at 11.25.23 (1).mp4'),
    ],
  },
  {
    title: 'Sapien9',
    year: '2024',
    category: 'Web',
    image: asset('src/assets/webs/sapien9/sapiens9.png'),
    description: 'Sitio corporativo para Sapien9, plataforma de ciberseguridad empresarial. Diseñamos una experiencia que transmite autoridad y confianza desde el primer scroll: visual premium, narrativa clara y código optimizado para velocidad y conversión.',
    url: 'https://sapien9.com/',
  },
  {
    title: 'Bolivia Fitness',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/boliviafitness/mockupbolivia.png'),
    description: 'Chatbot automatizado de atención y venta para Bolivia Fitness. Brinda atención de calidad mostrando los productos que busca el cliente, pregunta cuál le interesa y registra el pedido para pago, con opción de recojo o envío. Todo queda en base de datos y se envía a Lovable, donde los trabajadores revisan conversaciones, intervienen, gestionan pedidos y registran nuevas sucursales, productos o promociones.',
  },
  {
    title: 'Academia Diamond Art',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/diamont/mockupdiamont.png'),
    description: 'Chatbot especializado en inscripciones para Academia Diamond Art, academia de danza para niñas desde los 3 años: baby ballet de 3 a 6 años y disciplinas para edades mayores con horarios y costos variados. Da la bienvenida, muestra las sucursales —con ubicación en Maps— y los servicios de cada una. Todo queda registrado en Google Sheets para que el equipo revise la información y esté atento a clases de prueba o inscripciones, con intervención humana cuando lo vean necesario.',
  },
  {
    title: 'Meta Miami Investment Forum',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/metaMiami/mockupmiami.png'),
    description: 'Agente de IA con capacidad de venta y asignación de asesoría para Meta Miami Investment Forum, firma inmobiliaria. Automatiza la conversación y la atención al cliente, asignando a los encargados de Meta Miami para guiar al cliente en citas o llamadas agendadas. La plataforma para el equipo está montada en GoHighLevel: ingresan, revisan asignaciones y atienden directamente al cliente, con todos los datos de cada interacción registrados.',
  },
  {
    title: 'Shiba Hogar',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/shiva/mockupshiva.png'),
    description: 'Agente de IA con capacidad de venta y asesoría de aires acondicionados para Shiba Hogar. Atiende al cliente, cierra la venta, avisa al encargado cuando se realiza un depósito y envía la ubicación para cotizar. Toda la conversación queda en Google Sheets —junto a los productos y las preguntas frecuentes que el agente consulta— para que el asesor revise ventas y clientes, con intervención humana en vivo cuando se necesita. (En desarrollo)',
  },
  {
    title: 'Xiaomi',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/xiami/mockupxiaomi.png'),
    description: 'Chatbot de registro para la promoción del Día de la Madre de Xiaomi, con copia de los datos de conversación para auditoría de los participantes. Hace las preguntas para inscribir al cliente en el sorteo, valida los datos y guarda todo en Google Sheets para que el equipo de Xiaomi revise los registros; las imágenes enviadas se registran en una plataforma aparte.',
  },
  {
    title: 'Quimera AI',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/quimera/quimera.png'),
    description: 'Chatbot oficial de Quimera Group, encargado de la atención al cliente y de presentar los servicios del área Tech: desarrollo web, automatizaciones con IA, hosting y soluciones digitales a medida. Atiende consultas iniciales, califica leads, muestra el portafolio de servicios y conecta al cliente con el equipo según la necesidad concreta —todo con respuestas conversacionales que reflejan el tono de la marca y aceleran la conversión de visitantes en clientes.',
  },
  {
    title: 'Dudu Service',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-dudu.jpeg'),
    gallery: [
      asset('src/assets/branding/dudu-1.jpeg'),
      asset('src/assets/branding/dudu-2.jpeg'),
    ],
  },
  {
    title: 'Welding Solutions',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-welding.jpeg'),
    gallery: [
      asset('src/assets/branding/welding-1.jpeg'),
      asset('src/assets/branding/welding-2.jpeg'),
    ],
  },
  {
    title: 'Seremar',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-seremar.jpeg'),
    gallery: [
      asset('src/assets/branding/seremar-1.jpeg'),
      asset('src/assets/branding/seremar-2.jpeg'),
    ],
  },
]

const categories = ['Todos', 'Web', 'Anuncios', 'Contenido', 'Automatización con IA', 'Branding']

const adsGallery: string[] = Array.from({ length: 17 }, (_, i) => asset(`src/assets/anuncios/${i + 1}.jpeg`))

export const ProyectosPage = () => {
  const [active, setActive] = useState('Todos')
  const [selected, setSelected] = useState<Project | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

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

  const filtered = active === 'Todos'
    ? projects
    : projects.filter((p) => p.category === active)

  return (
    <>
      <Navbar />
      <div className='bg-[#050505] text-white grain relative overflow-x-clip min-h-screen'>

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

              <a
                href='#contacto'
                className='group inline-flex items-center gap-3 bg-[#83C400] text-black font-semibold py-4 px-8 rounded-full hover:bg-white transition-colors duration-300 w-fit shrink-0'
              >
                <span>Empezá tu proyecto</span>
                <ArrowUpRight className='w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1' strokeWidth={2.5} />
              </a>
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
