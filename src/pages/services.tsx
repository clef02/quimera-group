import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { ProcessTimeline } from "../components/ProcessTimeline"
import { motion, AnimatePresence } from "motion/react"
import {
  Globe, Target, MessageSquare, Bot, Sparkles,
  Compass, Wand2, Code2, TrendingUp,
  Settings, Unplug, BatteryWarning, Play, X,
} from "lucide-react"
import { CtaButton } from "../components/CtaButton"
import { DrawerButton } from "../components/DrawerButton"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import matrixVideo from "../assets/matrix.mp4"
import { asset } from "../utils/asset"
import { FaqSection } from "../components/FaqSection"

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
      <div className='bg-[#050505] text-white grain relative overflow-clip'>

        {/* Glows ambientales verdes */}
        <div className='absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[28%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>
        <div className='absolute top-[50%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[72%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[90%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[170px] pointer-events-none'></div>

        {/* ========== HERO ========== */}
        <section className='relative min-h-screen flex flex-col'>
          {/* Meta bar superior */}
          <motion.div
            className='relative z-10 flex justify-between items-center px-6 md:px-12 lg:px-16 pt-32'
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Catálogo · 5 servicios</span>
            </div>
            <span className='text-white/30 text-[11px] tracking-[0.3em] uppercase hidden md:inline'>
              2025 — Quimera Group
            </span>
          </motion.div>

          {/* Título a la izquierda, texto + CTA a la derecha */}
          <div className='relative z-10 flex-1 px-6 md:px-12 lg:px-16 pt-14 md:pt-20 pb-14 md:pb-20 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10 lg:gap-24'>
            <h1
              className='text-white title uppercase leading-[0.9] lg:flex-1 lg:max-w-3xl'
              style={{ fontSize: 'clamp(2.25rem, 5.5vw, 6rem)' }}
            >
              <motion.span
                className='block'
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                Diseñamos sistemas
              </motion.span>
              {/* Badge + palabra resaltada, mismo tratamiento que el "Hablemos" del home */}
              <motion.span
                className='flex items-center gap-3 md:gap-4 flex-wrap'
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className='inline-flex items-center justify-center w-[0.85em] h-[0.85em] rounded-full bg-[#83C400] shrink-0'>
                  <Sparkles className='w-[0.45em] h-[0.45em] text-black' strokeWidth={2.5} aria-hidden='true' />
                </span>
                <span>que hacen</span>
                <span className='bg-[#83C400] text-black px-2 md:px-4 rounded-sm'>crecer.</span>
              </motion.span>
            </h1>

            <motion.div
              className='lg:w-72 xl:w-80 shrink-0 flex flex-col items-start gap-6 lg:pt-4'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              <p className='text-white/60 text-sm md:text-base leading-relaxed'>
                Marketing, automatización y desarrollo en un solo sistema. Sin agencias múltiples. Sin caos.
              </p>
              <CtaButton href='#contacto'>Agendá una llamada gratuita</CtaButton>
            </motion.div>
          </div>

          {/* Imagen full-bleed que cierra el hero, fundida con el fondo */}
          <motion.div
            className='relative z-10 shrink-0 h-[38vh] md:h-[48vh] w-full overflow-hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            {/* Sin lazy: es la imagen más grande del viewport inicial (LCP) */}
            <motion.img
              src={asset('src/assets/socialIcons.jpg')}
              alt='Apps de redes sociales en la pantalla de un teléfono'
              fetchPriority='high'
              className='w-full h-full object-cover'
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
            <div className='absolute inset-0 bg-linear-to-b from-[#050505] via-transparent to-[#050505]'></div>
          </motion.div>
        </section>

        {/* ========== EL PROBLEMA ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-40'>
          <div className='flex flex-col lg:flex-row gap-12 lg:gap-20'>

            {/* Columna izquierda: etiqueta + titular */}
            <motion.div
              className='w-full lg:w-2/5 shrink-0'
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6 }}
            >
              <span className='text-white/40 text-[11px] tracking-[0.25em] uppercase'>[ El problema ]</span>
              <h2 className='text-white title uppercase leading-[0.9] mt-6' style={{ fontSize: 'clamp(2rem, 3.4vw, 3.75rem)' }}>
                No te falta marketing.<br />
                {/* Resaltado que se rellena al entrar en viewport, igual que el del home */}
                <motion.span
                  className='leading-[1.15] px-1 md:px-2 rounded-sm [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                  style={{
                    backgroundImage: 'linear-gradient(#83C400, #83C400)',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: '100% 0',
                  }}
                  initial={{ backgroundSize: '0% 100%', color: '#ffffff' }}
                  whileInView={{ backgroundSize: '100% 100%', color: '#000000' }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{
                    duration: 0.9,
                    ease: [0.65, 0, 0.35, 1],
                    delay: 0.35,
                    color: { duration: 0.35, delay: 0.85 },
                  }}
                >
                  Te falta sistema.
                </motion.span>
              </h2>
              <p className='text-white/50 text-sm leading-relaxed mt-6 max-w-sm'>
                Cuando la estrategia, la tecnología y los procesos no están conectados, crecer se vuelve caótico. Lo arreglamos con un solo sistema.
              </p>
            </motion.div>

            {/* Grilla 2x2 con divisores finos e ícono arriba de cada celda */}
            <div className='flex-1 grid grid-cols-1 md:grid-cols-2 lg:border-l lg:border-white/10'>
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
                    className={`group flex flex-col p-8 md:p-10 lg:p-12 transition-colors duration-500 hover:bg-white/2 border-white/10 border-b last:border-b-0 ${
                      i < 2 ? 'md:border-b' : 'md:border-b-0'
                    } ${i % 2 === 0 ? 'md:border-r' : ''}`}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  >
                    <Icon
                      className='w-9 h-9 text-[#83C400] group-hover:scale-110 transition-transform duration-500'
                      strokeWidth={1}
                    />
                    <h3 className='text-white title uppercase leading-tight mt-8 text-xl md:text-2xl'>
                      {p.title}
                    </h3>
                    <p className='text-white/50 text-sm leading-relaxed mt-3 max-w-xs'>
                      {p.desc}
                    </p>
                  </motion.div>
                )
              })}
            </div>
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
              5 servicios.<br />Un sistema{' '}
              {/* Resaltado que se rellena al entrar en viewport, igual que el del home */}
              <motion.span
                className='leading-[1.15] px-1 md:px-2 rounded-sm [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                style={{
                  backgroundImage: 'linear-gradient(#83C400, #83C400)',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: '100% 0',
                }}
                initial={{ backgroundSize: '0% 100%', color: '#ffffff' }}
                whileInView={{ backgroundSize: '100% 100%', color: '#000000' }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{
                  duration: 0.9,
                  ease: [0.65, 0, 0.35, 1],
                  delay: 0.35,
                  color: { duration: 0.35, delay: 0.85 },
                }}
              >
                completo.
              </motion.span>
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
                image: asset('src/assets/web.webp'),
                video: asset('src/assets/web-kristel.mp4'),
                href: '/diseno-web',
              },
              {
                num: '02',
                icon: Target,
                title: 'Publicidad Digital (Google · Meta · TikTok)',
                benefit: 'Invertís en resultados reales, no en tráfico vacío.',
                desc: 'Campañas en Google Ads, Meta y TikTok diseñadas para conversión real. Optimización constante basada en datos, no en suposiciones.',
                deliverables: ['Estrategia de campañas', 'Creativos y copy', 'Segmentación avanzada', 'A/B testing', 'Optimización de ROAS', 'Reportes mensuales'],
                image: asset('src/assets/ads.webp'),
                href: '/publicidad',
              },
              {
                num: '03',
                icon: MessageSquare,
                title: 'Gestión de Contenido y Redes',
                benefit: 'Construimos audiencia y la convertimos en ventas.',
                desc: 'Estrategia de contenido, gestión de redes sociales y producción audiovisual que genera comunidad real y vende mientras dormís.',
                deliverables: ['Estrategia editorial', 'Calendarios mensuales', 'Diseño de posts', 'Community management', 'Producción de video', 'Reportes de engagement'],
                image: asset('src/assets/redes.webp'),
                href: '/redes-sociales',
              },
              {
                num: '04',
                icon: Bot,
                title: 'Automatización con IA',
                benefit: 'Tu negocio funcionando 24/7 sin que estés.',
                desc: 'Chatbots inteligentes, flujos automatizados, integraciones de CRM. Tu equipo se libera de las tareas repetitivas y se enfoca en cerrar.',
                deliverables: ['Chatbots con IA', 'Flujos automatizados', 'Integración CRM', 'Email marketing automation', 'Conexión APIs', 'Dashboards en tiempo real'],
                image: asset('src/assets/automation.webp'),
                video: asset('src/assets/ia - kristel.mp4'),
                href: '/automatizacion-ia',
              },
              {
                num: '05',
                icon: Sparkles,
                title: 'Identidad de Marca',
                benefit: 'Que te elijan, te recuerden y vuelvan.',
                desc: 'Identidad visual completa, sistema de marca y comunicación que diferencia, posiciona y construye valor a largo plazo.',
                deliverables: ['Logo y sistema visual', 'Brand book completo', 'Tono de voz', 'Aplicaciones', 'Mockups y assets', 'Guidelines de uso'],
                image: asset('src/assets/marketign.webp'),
                href: '/branding',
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
                        preload='metadata'
                        className='w-full h-full object-cover transition-transform duration-900 ease-out group-hover:scale-105'
                      />
                    ) : (
                      <img src={s.image} alt={s.title} loading='lazy' className='w-full h-full object-cover transition-transform duration-900 ease-out group-hover:scale-105' />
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
                    {'href' in s && s.href && (
                      <CtaButton to={s.href} size='sm' className='mt-4 w-fit'>
                        Ver más sobre {s.title}
                      </CtaButton>
                    )}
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

            <DrawerButton
              href='#contacto'
              label='Agendá una llamada'
              topText='Diagnóstico gratis...'
              bottomText='...en 15 minutos'
              className='relative shrink-0 self-center md:self-auto'
            />
          </motion.div>
        </section>

        {/* ========== EL PROCESO ========== */}
        <ProcessTimeline
          eyebrow='Nuestro sistema'
          title='Cómo trabajamos'
          description='Cuatro pasos claros. Sin sorpresas, sin demoras. De la idea al crecimiento.'
          steps={[
            { icon: Compass, num: '01', title: 'Diagnóstico', desc: 'Detectamos fricciones y oportunidades reales de crecimiento.' },
            { icon: Wand2, num: '02', title: 'Estrategia', desc: 'Diseñamos un plan estructural alineado a tus objetivos.' },
            { icon: Code2, num: '03', title: 'Construcción', desc: 'Implementamos la infraestructura para soportar el crecimiento.' },
            { icon: TrendingUp, num: '04', title: 'Escalamiento', desc: 'Optimizamos, automatizamos y expandimos lo que funciona.' },
          ]}
        />

        {/* ========== FAQ (+ schema FAQPage) ========== */}


        <FaqSection slug='agencia-de-marketing-digital' />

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
              src={matrixVideo}
              autoPlay
              loop
              muted
              playsInline
              preload='metadata'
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

              <CtaButton href='#contacto' className='w-fit shrink-0'>
                Empezá hoy
              </CtaButton>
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
