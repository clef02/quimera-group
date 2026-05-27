import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageHero } from "../components/PageHero"
import { PageMeta } from "../components/PageMeta"
import { motion, AnimatePresence } from "motion/react"
import {
  Globe, Target, MessageSquare, Bot, Sparkles,
  Compass, Wand2, Code2, TrendingUp,
  Settings, Unplug, BatteryWarning, ArrowRight, Play, X,
} from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import ttecnologicoVideo from "../assets/ttecnologico.mp4"
import { asset } from "../utils/asset"

gsap.registerPlugin(ScrollTrigger)

export const ServicesPage = () => {
  const bigNumberRefs = useRef<HTMLSpanElement[]>([])
  const marqueeRef = useRef<HTMLDivElement>(null)
  const marqueeTrackRef = useRef<HTMLDivElement>(null)
  const [videoLightbox, setVideoLightbox] = useState<string | null>(null)

  // Cierra el lightbox con tecla Escape
  useEffect(() => {
    if (!videoLightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoLightbox])

  const addBigNumber = (el: HTMLSpanElement | null) => {
    if (el && !bigNumberRefs.current.includes(el)) bigNumberRefs.current.push(el)
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax de los números gigantes (más lento que el scroll)
      bigNumberRefs.current.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 30 },
          {
            yPercent: -30,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        )
      })

      // Marquee horizontal scroll-driven
      if (marqueeRef.current && marqueeTrackRef.current) {
        const trackWidth = marqueeTrackRef.current.scrollWidth / 2
        gsap.to(marqueeTrackRef.current, {
          x: -trackWidth,
          ease: 'none',
          scrollTrigger: {
            trigger: marqueeRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        })
      }
    })

    ScrollTrigger.refresh()

    return () => {
      ctx.revert()
      ScrollTrigger.getAll().forEach((t) => t.kill())
      bigNumberRefs.current = []
    }
  }, [])

  return (
    <>
      <PageMeta
        title='Servicios | Quimera Group'
        description='Marketing, desarrollo web, automatización con IA y publicidad digital. Servicios diseñados para hacer crecer tu negocio con estrategia y datos.'
        path='/servicios'
      />
      <Navbar />
      <div className='bg-[#050505] text-white grain relative overflow-x-clip'>

        {/* Glows ambientales verdes */}
        <div className='absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[28%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>
        <div className='absolute top-[50%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[72%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[90%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[170px] pointer-events-none'></div>

        {/* ========== HERO ========== */}
        <PageHero
          ghostText='SERVICIOS'
          eyebrowLeft='Catálogo · 5 servicios'
          eyebrowRight='2025 — Quimera Group'
          titleLine1='Sistemas que'
          titleLine2='hacen crecer'
          video={{ src: ttecnologicoVideo, label: 'NUESTRO STACK' }}
          subtitle={'Marketing, automatización y desarrollo en un solo sistema.\nSin agencias múltiples. Sin caos.'}
          ctaText='Agendá una llamada gratuita'
          ctaHref='#contacto'
          marqueeItems={['Desarrollo Web', 'Publicidad Digital', 'Gestión de Contenido y Redes', 'Automatización con IA', 'Identidad de Marca']}
        />


        {/* ========== EL PROBLEMA ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-40'>
          <motion.div
            className='flex flex-col gap-8 mb-20 md:mb-28 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>El problema</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(1.75rem, 3.5vw, 4rem)' }}>
              La mayoría no falla<br />por falta de marketing.<br />
              <span className='text-[#83C400]'>Falla por falta de sistemas.</span>
            </h2>
            <p className='text-white/60 text-base max-w-2xl leading-relaxed'>
              Cuando la estrategia, la tecnología y los procesos no están conectados, crecer se vuelve caótico. Lo arreglamos con un solo sistema.
            </p>
          </motion.div>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
            {[
              { icon: Compass, title: 'Marketing sin dirección', desc: 'Acciones aisladas sin impacto medible.' },
              { icon: Unplug, title: 'Tecnología desconectada', desc: 'Herramientas que no se hablan entre sí.' },
              { icon: BatteryWarning, title: 'Equipos saturados', desc: 'Mucho esfuerzo, pocos resultados.' },
              { icon: Settings, title: 'Procesos manuales', desc: 'Tu empresa depende de tareas repetitivas.' },
            ].map((p, i) => {
              const Icon = p.icon
              return (
                <motion.div
                  key={i}
                  className='group relative border border-white/10 bg-white/2 rounded-2xl p-8 flex flex-col gap-6 overflow-hidden transition-colors duration-500 hover:border-[#83C400]/40 hover:bg-white/4'
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                >
                  {/* Glow sutil en hover */}
                  <div className='pointer-events-none absolute -top-16 -right-16 w-40 h-40 bg-[#83C400]/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
                  {/* Índice */}
                  <span className='absolute top-6 right-6 text-white/15 text-xs title tracking-widest'>0{i + 1}</span>
                  <div className='w-12 h-12 rounded-xl border border-[#83C400]/30 bg-[#83C400]/5 flex items-center justify-center group-hover:bg-[#83C400]/10 group-hover:scale-110 transition-all duration-500'>
                    <Icon className='w-6 h-6 text-[#83C400]' strokeWidth={1.5} />
                  </div>
                  <div className='relative flex flex-col gap-2'>
                    <h3 className='text-white text-lg title uppercase'>{p.title}</h3>
                    <p className='text-white/50 text-sm leading-relaxed'>{p.desc}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* ========== MARQUEE GIGANTE SCROLL-DRIVEN ========== */}
        <section ref={marqueeRef} className='py-20 overflow-hidden border-y border-white/10'>
          <div ref={marqueeTrackRef} className='flex items-center gap-16 w-max whitespace-nowrap'>
            {[...Array(2)].map((_, g) => (
              <div key={g} className='flex items-center gap-16'>
                {['Marketing', 'Automatización', 'Web', 'Chatbots con IA', 'Branding', 'Anuncios', 'Contenido', 'CRM'].map((word, i) => (
                  <div key={i} className='flex items-center gap-16'>
                    <span
                      className='title uppercase font-black leading-none'
                      style={{
                        fontSize: 'clamp(4rem, 12vw, 14rem)',
                        ...(i % 2 === 1
                          ? { color: 'transparent', WebkitTextStroke: '1.5px rgba(255,255,255,0.22)' }
                          : { color: '#fff' }),
                      }}
                    >
                      {word}
                    </span>
                    <span className='w-4 h-4 rounded-full bg-[#83C400] shrink-0'></span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* ========== LA SOLUCIÓN — 5 SERVICIOS ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-40'>
          <motion.div
            className='flex flex-col gap-8 mb-20 md:mb-32 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>La solución</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}>
              5 servicios.<br />Un sistema <span className='text-[#83C400]'>completo</span>.
            </h2>
          </motion.div>

          <div className='flex flex-col gap-24 md:gap-44'>
            {[
              {
                num: '01',
                icon: Globe,
                title: 'Desarrollo Web',
                benefit: 'Cada visita cuenta. Diseñamos para que se conviertan en clientes.',
                desc: 'Landing pages, e-commerce y sitios corporativos optimizados para velocidad, SEO y conversión. Diseño premium con código limpio que carga rápido en cualquier dispositivo.',
                deliverables: ['Diseño UI/UX', 'Desarrollo frontend', 'Integración CMS', 'Optimización SEO', 'Velocidad y performance', 'Analítica configurada'],
                image: asset('src/assets/web.jpg'),
                video: asset('src/assets/web-kristel.mp4'),
              },
              {
                num: '02',
                icon: Target,
                title: 'Publicidad Digital (Google · Meta · TikTok)',
                benefit: 'Invertís en resultados reales, no en tráfico vacío.',
                desc: 'Campañas en Google Ads, Meta y TikTok diseñadas para conversión real. Optimización constante basada en datos, no en suposiciones.',
                deliverables: ['Estrategia de campañas', 'Creativos y copy', 'Segmentación avanzada', 'A/B testing', 'Optimización de ROAS', 'Reportes mensuales'],
                image: asset('src/assets/ads.jpg'),
              },
              {
                num: '03',
                icon: MessageSquare,
                title: 'Gestión de Contenido y Redes',
                benefit: 'Construimos audiencia y la convertimos en ventas.',
                desc: 'Estrategia de contenido, gestión de redes sociales y producción audiovisual que genera comunidad real y vende mientras dormís.',
                deliverables: ['Estrategia editorial', 'Calendarios mensuales', 'Diseño de posts', 'Community management', 'Producción de video', 'Reportes de engagement'],
                image: asset('src/assets/redes.jpg'),
              },
              {
                num: '04',
                icon: Bot,
                title: 'Automatización con IA',
                benefit: 'Tu negocio funcionando 24/7 sin que estés.',
                desc: 'Chatbots inteligentes, flujos automatizados, integraciones de CRM. Tu equipo se libera de las tareas repetitivas y se enfoca en cerrar.',
                deliverables: ['Chatbots con IA', 'Flujos automatizados', 'Integración CRM', 'Email marketing automation', 'Conexión APIs', 'Dashboards en tiempo real'],
                image: asset('src/assets/automation.jpg'),
                video: asset('src/assets/ia - kristel.mp4'),
              },
              {
                num: '05',
                icon: Sparkles,
                title: 'Identidad de Marca',
                benefit: 'Que te elijan, te recuerden y vuelvan.',
                desc: 'Identidad visual completa, sistema de marca y comunicación que diferencia, posiciona y construye valor a largo plazo.',
                deliverables: ['Logo y sistema visual', 'Brand book completo', 'Tono de voz', 'Aplicaciones', 'Mockups y assets', 'Guidelines de uso'],
                image: asset('src/assets/marketign.jpg'),
              },
            ].map((s, i) => {
              const Icon = s.icon
              const reverse = i % 2 === 1
              return (
                <div key={i} className='relative'>
                  {/* Número gigante parallax de fondo */}
                  <span
                    ref={addBigNumber}
                    className={`absolute top-1/2 -translate-y-1/2 ${reverse ? 'left-0' : 'right-0'} text-white/4 title font-black leading-none pointer-events-none select-none z-0`}
                    style={{ fontSize: 'clamp(12rem, 32vw, 38rem)' }}
                  >
                    {s.num}
                  </span>

                <motion.div
                  className={`relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${reverse ? 'lg:[direction:rtl]' : ''}`}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.7 }}
                >
                  {/* Image / Video */}
                  <div className='relative aspect-4/3 rounded-3xl overflow-hidden lg:[direction:ltr] group ring-1 ring-white/10 shadow-2xl shadow-black/40'>
                    {'video' in s && s.video ? (
                      <video
                        src={s.video as string}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className='w-full h-full object-cover transition-transform duration-900 ease-out group-hover:scale-105'
                      />
                    ) : (
                      <img src={s.image} alt={s.title} className='w-full h-full object-cover transition-transform duration-900 ease-out group-hover:scale-105' />
                    )}
                    <div className='absolute inset-0 bg-linear-to-tr from-black/70 via-black/20 to-transparent'></div>
                    <div className='pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10'></div>
                    {'video' in s && s.video && (
                      <button
                        type='button'
                        onClick={() => setVideoLightbox(s.video as string)}
                        aria-label='Ver video completo'
                        className='absolute inset-0 flex items-center justify-center cursor-pointer'
                      >
                        <span className='w-20 h-20 rounded-full bg-[#83C400]/90 backdrop-blur-sm flex items-center justify-center shadow-2xl shadow-black/60 group-hover:scale-110 hover:bg-white transition duration-300'>
                          <Play className='w-8 h-8 text-black ml-1' fill='currentColor' />
                        </span>
                      </button>
                    )}
                    <span className='absolute top-6 left-6 text-[#83C400] title text-sm tracking-[0.3em]'>[{s.num}]</span>
                  </div>

                  {/* Content */}
                  <div className='flex flex-col gap-6 lg:[direction:ltr]'>
                    <div className='w-14 h-14 rounded-full border border-[#83C400]/40 bg-[#83C400]/5 flex items-center justify-center'>
                      <Icon className='w-6 h-6 text-[#83C400]' strokeWidth={1.5} />
                    </div>
                    <h3 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
                      {s.title}
                    </h3>
                    <p className='text-[#83C400] text-base font-semibold leading-snug'>{s.benefit}</p>
                    <p className='text-white/60 text-base leading-relaxed max-w-md'>{s.desc}</p>
                    <ul className='grid grid-cols-2 gap-x-8 gap-y-3 mt-2 max-w-md'>
                      {s.deliverables.map((d, j) => (
                        <li key={j} className='flex items-start gap-2 text-white/70 text-sm'>
                          <span className='text-[#83C400] text-base leading-none mt-0.5'>+</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
                </div>
              )
            })}
          </div>
        </section>

        {/* ========== CTA MID-PAGE ========== */}
        <section className='w-full px-6 md:px-12 lg:px-16 py-24 md:py-40'>
          <motion.div
            className='relative w-full rounded-3xl border border-white/10 overflow-hidden p-14 md:p-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-12'
            style={{ background: 'linear-gradient(135deg, #0a1205 0%, #050505 60%)' }}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <div className='absolute -top-32 -right-32 w-96 h-96 bg-[#83C400]/20 rounded-full blur-[120px] pointer-events-none'></div>

            <div className='relative flex flex-col gap-4 max-w-xl'>
              <div className='flex items-center gap-2'>
                <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Empezá hoy</span>
              </div>
              <h3 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
                ¿Cuál de estos servicios<br />necesitás primero?
              </h3>
              <p className='text-white/60 text-sm max-w-md'>
                Te ayudamos a identificar exactamente qué pieza falta en tu sistema. 15 minutos. Sin compromiso.
              </p>
            </div>

            <a
              href='#contacto'
              className='relative group inline-flex items-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-4 pl-7 pr-3 rounded-full transition-all duration-300 text-sm shrink-0 shadow-lg shadow-[#83C400]/20 hover:shadow-[#83C400]/0'
            >
              <span>Agendá una llamada</span>
              <span className='w-10 h-10 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
                <ArrowRight className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors' strokeWidth={2.5} />
              </span>
            </a>
          </motion.div>
        </section>

        {/* ========== EL PROCESO ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-40'>
          <motion.div
            className='flex flex-col gap-8 mb-20 md:mb-28 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Nuestro sistema</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
              Cómo trabajamos
            </h2>
            <p className='text-white/60 text-base max-w-2xl'>
              Cuatro pasos claros. Sin sorpresas, sin demoras. De la idea al crecimiento.
            </p>
          </motion.div>

          {/* Timeline horizontal conectado */}
          <div className='relative pt-12'>
            {/* Línea conectora base */}
            <div className='absolute top-24 left-12 right-12 h-px bg-white/10 hidden lg:block'></div>

            {/* Línea verde animada (progreso) */}
            <motion.div
              className='absolute top-24 left-12 right-12 h-px bg-[#83C400] origin-left hidden lg:block'
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
            />

            {/* Stations */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-6 relative'>
              {[
                { icon: Compass, num: '01', title: 'Diagnóstico', desc: 'Detectamos fricciones y oportunidades reales de crecimiento.' },
                { icon: Wand2, num: '02', title: 'Estrategia', desc: 'Diseñamos un plan estructural alineado a tus objetivos.' },
                { icon: Code2, num: '03', title: 'Construcción', desc: 'Implementamos la infraestructura para soportar el crecimiento.' },
                { icon: TrendingUp, num: '04', title: 'Escalamiento', desc: 'Optimizamos, automatizamos y expandimos lo que funciona.' },
              ].map((step, i) => {
                const Icon = step.icon
                return (
                  <motion.div
                    key={i}
                    className='group flex flex-col items-start gap-8 relative'
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.6, delay: 0.5 + i * 0.15 }}
                  >
                    {/* Station node con icono */}
                    <div className='relative z-10'>
                      <div className='pointer-events-none absolute inset-0 rounded-full bg-[#83C400]/25 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>
                      <div className='relative w-24 h-24 rounded-full bg-[#050505] border-2 border-[#83C400] flex items-center justify-center group-hover:bg-[#83C400] transition-all duration-500'>
                        <Icon className='w-9 h-9 text-[#83C400] group-hover:text-black transition-colors duration-500' strokeWidth={1.5} />
                      </div>
                    </div>

                    {/* Big number */}
                    <span className='text-[#83C400] title leading-none' style={{ fontSize: 'clamp(2.5rem, 4vw, 4rem)' }}>
                      {step.num}
                    </span>

                    {/* Title */}
                    <h3 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(1.5rem, 2.2vw, 2.5rem)' }}>
                      {step.title}
                    </h3>

                    {/* Description */}
                    <p className='text-white/60 text-sm leading-relaxed max-w-65'>
                      {step.desc}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ========== CTA FINAL ========== */}
        <section className='w-full px-4 md:px-8 pt-16 pb-16'>
          <motion.div
            className='relative w-full rounded-3xl overflow-hidden min-h-[60vh] md:min-h-[90vh]'
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <video
              src={ttecnologicoVideo}
              autoPlay
              loop
              muted
              playsInline
              className='absolute inset-0 w-full h-full object-cover'
            />
            <div className='absolute inset-0 bg-black/60'></div>

            {/* Texto + CTA — apilados en mobile, esquinas opuestas en desktop */}
            <div className='absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 md:p-14 md:flex-row md:items-end md:justify-between'>
              <div className='max-w-2xl'>
                <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>Construyamos juntos</span>
                <h2 className='text-white title uppercase leading-[0.9] mt-3' style={{ fontSize: 'clamp(2rem, 4.5vw, 5.5rem)' }}>
                  Tu sistema te está<br />esperando
                </h2>
              </div>

              <a
                href='#contacto'
                className='group inline-flex items-center gap-3 bg-[#83C400] text-black font-semibold py-4 px-8 rounded-full hover:bg-white transition-all duration-300 w-fit shrink-0 shadow-lg shadow-[#83C400]/20 hover:shadow-[#83C400]/0'
              >
                <span>Empezá hoy</span>
                <ArrowRight className='w-4 h-4 transition-transform group-hover:translate-x-1' strokeWidth={2.5} />
              </a>
            </div>
          </motion.div>
        </section>

        <FooterHome />
      </div>

      {/* Lightbox de video — reproduce con sonido en pantalla completa */}
      <AnimatePresence>
        {videoLightbox && (
          <motion.div
            className='fixed inset-0 z-100 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 cursor-zoom-out'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setVideoLightbox(null)}
          >
            <button
              type='button'
              onClick={() => setVideoLightbox(null)}
              className='absolute top-5 right-5 md:top-8 md:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors z-10'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5' />
            </button>
            <motion.video
              src={videoLightbox}
              autoPlay
              controls
              playsInline
              className='max-w-full max-h-full rounded-lg cursor-default'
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
