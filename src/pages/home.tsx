import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import RotatingText from "../components/RotatingText"
import { FlowingMenuRow } from "../components/FlowingMenuRow"
import { CountUp } from "../components/CountUp"
import { ProjectSheet, type Project } from "../components/ProjectSheet"
import { DrawerButton } from "../components/DrawerButton"
import { CtaButton } from "../components/CtaButton"
import { findProject } from "../data/projects"
import { Compass, Wand2, Code2, TrendingUp } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import quimeraImg from "../assets/quimera.webp"
import quimera640 from "../assets/quimera-640.webp"
import quimera1024 from "../assets/quimera-1024.webp"
import quimera1536 from "../assets/quimera-1536.webp"
import matrixVideo from "../assets/matrix.mp4"
import { asset } from "../utils/asset"

gsap.registerPlugin(ScrollTrigger)

const logoModules = import.meta.glob('../assets/logos/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>

// El nombre sale del archivo ("Blue Jay WH@3x.webp" -> "Blue Jay"), para que el
// alt diga de quién es el logo en vez de repetir "Cliente" 34 veces.
const clientLogos = Object.entries(logoModules).map(([path, src]) => ({
  src,
  name: path
    .split('/')
    .pop()!
    .replace(/\.webp$/, '')
    .replace(/@\d+x/i, '')
    .replace(/[\s_-]*(WH|BK|Negativo|Positivo)\b.*$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim(),
}))

const sectionColors = [
  "#050505",   // Hero - negro puro
  "#0a0a0a",   // Confían en nosotros - negro suave
  "#0d1a0a",   // Qué hacemos - negro verdoso
  "#050505",   // Servicios - negro puro
  "#0a1205",   // Método - verde muy oscuro
  "#0d0d0d",   // Equipo - gris oscuro
  "#08120a",   // Galería - verde profundo
  "#050505",   // Footer - negro
]

// Sticker pill verde que se intercala en el statement tipográfico (decorativo)
const Sticker = ({ label, rotate, delay }: { label: string; rotate: number; delay: number }) => {
  const reduced = useReducedMotion()
  return (
    <motion.span
      aria-hidden='true'
      className='inline-block align-middle bg-[#83C400] text-black text-xs md:text-base font-semibold px-3 py-1 md:px-4 md:py-1.5 rounded-full whitespace-nowrap mx-1 md:mx-2 shadow-lg shadow-[#83C400]/25'
      style={{ rotate }}
      initial={{ opacity: 0, scale: 0.4 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay }}
    >
      <motion.span
        className='inline-block'
        animate={reduced ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        {label}
      </motion.span>
    </motion.span>
  )
}

export const HomePage = () => {

    const [selectedProject, setSelectedProject] = useState<Project | null>(null)
    const prefersReducedMotion = useReducedMotion()

    const mainRef = useRef<HTMLDivElement>(null)
    const sectionsRef = useRef<HTMLDivElement[]>([])
    const revealRef = useRef<HTMLDivElement>(null)
    const methodRef = useRef<HTMLDivElement>(null)
    const videoWrapRef = useRef<HTMLDivElement>(null)
    const methodTextRef = useRef<HTMLDivElement>(null)
    const numbersTopRef = useRef<HTMLDivElement>(null)
    const numbersBottomRef = useRef<HTMLDivElement>(null)
    const progressPathRef = useRef<SVGPathElement>(null)
    const heroRef = useRef<HTMLDivElement>(null)
    const heroImageRef = useRef<HTMLImageElement>(null)
    const heroBgTextRef = useRef<HTMLDivElement>(null)
    const heroLeftTextRef = useRef<HTMLDivElement>(null)
    const heroRightTextRef = useRef<HTMLDivElement>(null)

    const addSection = (el: HTMLDivElement | null) => {
      if (el && !sectionsRef.current.includes(el)) {
        sectionsRef.current.push(el)
      }
    }

    useLayoutEffect(() => {
      if (!mainRef.current) return

      const ctx = gsap.context(() => {
        sectionsRef.current.forEach((section, i) => {
          gsap.to(mainRef.current, {
            backgroundColor: sectionColors[i] || "#050505",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 60%",
              end: "top 20%",
              scrub: 1,
            },
          })
        })
      }, mainRef)

      // Hero entrada animation
      if (heroRef.current && heroImageRef.current && heroBgTextRef.current && heroLeftTextRef.current && heroRightTextRef.current) {
        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } })

        heroTl.fromTo(heroBgTextRef.current, {
          opacity: 0,
          scale: 1.2,
        }, {
          opacity: 1,
          scale: 1,
          duration: 1.4,
        })

        heroTl.fromTo(heroImageRef.current, {
          opacity: 0,
          scale: 0.8,
          y: 40,
        }, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.2,
        }, "-=1")

        heroTl.fromTo(heroLeftTextRef.current, {
          opacity: 0,
          x: -40,
        }, {
          opacity: 1,
          x: 0,
          duration: 0.8,
        }, "-=0.7")

        heroTl.fromTo(heroRightTextRef.current, {
          opacity: 0,
          x: 40,
        }, {
          opacity: 1,
          x: 0,
          duration: 0.8,
        }, "-=0.8")
      }

      // Parallax sutil del mouse - solo imagen, sin rotación 3D
      const handleMouseMove = (e: MouseEvent) => {
        if (!heroRef.current || !heroImageRef.current) return
        const rect = heroRef.current.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width - 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5

        gsap.to(heroImageRef.current, {
          x: x * 10,
          y: y * 8,
          duration: 1.2,
          ease: "power2.out",
        })
      }
      heroRef.current?.addEventListener("mousemove", handleMouseMove)

      // Method video animation
      if (methodRef.current && videoWrapRef.current && methodTextRef.current && numbersTopRef.current && numbersBottomRef.current) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: methodRef.current,
            start: "top top",
            end: "+=150%",
            scrub: 1,
            pin: true,
          },
        })

        // Video shrinks from full screen to centered square
        tl.fromTo(videoWrapRef.current, {
          width: "100%",
          height: "100vh",
          borderRadius: "0px",
        }, {
          width: "50%",
          height: "60vh",
          borderRadius: "24px",
          duration: 1,
          ease: "power2.inOut",
        })

        // Text fades in and slides up
        tl.fromTo(methodTextRef.current, {
          opacity: 0,
          y: 40,
        }, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        }, "-=0.5")

        // Numbers top slide down and fade in
        tl.fromTo(numbersTopRef.current, {
          opacity: 0,
          y: -50,
        }, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        }, "-=0.5")

        // Numbers bottom slide up and fade in
        tl.fromTo(numbersBottomRef.current, {
          opacity: 0,
          y: 50,
        }, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        }, "-=0.5")

        // Progress line draws itself
        if (progressPathRef.current) {
          const pathLength = progressPathRef.current.getTotalLength()
          gsap.set(progressPathRef.current, {
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength,
          })
          tl.to(progressPathRef.current, {
            strokeDashoffset: 0,
            duration: 1,
            ease: "power2.inOut",
          }, "-=0.8")
        }
      }

      // Reveal text animation
      if (revealRef.current) {
        const words = revealRef.current.querySelectorAll('.reveal-word')
        gsap.to(words, {
          color: "rgba(255,255,255,1)",
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: revealRef.current,
            start: "top 70%",
            end: "top 20%",
            scrub: 1,
          },
        })
      }

      const heroEl = heroRef.current
      return () => {
        ctx.revert()
        ScrollTrigger.getAll().forEach(t => t.kill())
        if (heroEl) heroEl.removeEventListener("mousemove", handleMouseMove)
      }
    }, [])

    return (
    <>
        <PageMeta
            title='Quimera Group | Agencia de Marketing Digital en Santa Cruz, Bolivia'
            description='Marketing, desarrollo web y automatización con IA. Consultora estratégica desde Bolivia para LATAM. Llevamos negocios al próximo nivel con estrategia, datos y ejecución.'
            path='/'
        />
        <div ref={mainRef} className='bg-[#050505] relative overflow-clip grain'>
            {/* Glow ambiental hero */}
            <div className='absolute top-[5%] left-1/2 -translate-x-1/2 w-160 h-160 bg-[#83C400]/15 rounded-full blur-[160px] pointer-events-none'></div>
            <div className='absolute top-[20%] -left-40 w-128 h-128 bg-[#83C400]/12 rounded-full blur-[160px] pointer-events-none'></div>
            <div className='absolute top-[35%] -right-40 w-136 h-136 bg-[#83C400]/10 rounded-full blur-[170px] pointer-events-none'></div>
            <Navbar />
            <div ref={(el) => { addSection(el); heroRef.current = el }} className='h-screen sticky top-0 flex items-center justify-center overflow-hidden'>

              {/* Texto QUIMERA gigante de fondo */}
              <div ref={heroBgTextRef} className='absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden'>
                <h1 className='text-white/5 font-black title uppercase whitespace-nowrap text-center' style={{ fontSize: '28vw', lineHeight: 0.8, letterSpacing: '0.02em' }}>
                  QUIMERA
                </h1>
              </div>

              {/* Imagen de la quimera — fill total en mobile (object-cover), centrada en desktop */}
              <div className='absolute inset-0 z-10 md:relative md:w-full md:h-auto md:flex md:items-center md:justify-center'>
                {/* Elemento LCP. El srcset evita que un móvil de 400px baje la versión de 2278px. */}
                <img
                  ref={heroImageRef}
                  src={quimeraImg}
                  srcSet={`${quimera640} 640w, ${quimera1024} 1024w, ${quimera1536} 1536w, ${quimeraImg} 2278w`}
                  sizes='100vw'
                  width={2278}
                  height={1773}
                  alt='Ilustración de la quimera, símbolo de Quimera Group'
                  fetchPriority='high'
                  decoding='async'
                  className='w-full h-full object-cover object-center md:w-auto md:h-auto md:max-h-screen md:object-contain drop-shadow-[0_0_80px_rgba(131,196,0,0.15)]'
                />
              </div>

              {/* Gradiente bottom para legibilidad del bloque inferior (mobile) */}
              <div className='absolute inset-x-0 bottom-0 h-[70vh] md:hidden bg-linear-to-t from-black via-black/90 via-30% to-transparent z-15 pointer-events-none'></div>

              {/* Gradiente top para legibilidad del título (mobile) */}
              <div className='absolute inset-x-0 top-0 h-[28vh] md:hidden bg-linear-to-b from-black/85 via-black/45 to-transparent z-15 pointer-events-none'></div>

              {/* Texto izquierda - headline con outcomes */}
              <div ref={heroLeftTextRef} className='absolute left-6 md:left-16 top-28 md:top-auto md:bottom-32 z-20 max-w-[90vw]'>
                <h2 className='hero-split text-white title uppercase leading-none font-bold tracking-tight' style={{ fontSize: 'clamp(2rem, 8vw, 6rem)' }}>
                  Marketing<br />
                  <span className='inline-flex items-baseline gap-2 md:gap-4'>
                    <span>que</span>
                    <RotatingText
                      texts={['convierte', 'escala', 'vende', 'automatiza']}
                      mainClassName='text-[#83C400] overflow-hidden'
                      staggerFrom='last'
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '-120%' }}
                      staggerDuration={0.025}
                      splitLevelClassName='overflow-hidden pb-2'
                      transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                      rotationInterval={2500}
                    />
                  </span>
                </h2>
              </div>

              {/* Texto derecha - value prop + CTA primario */}
              <div ref={heroRightTextRef} className='absolute left-6 right-6 md:left-auto md:right-16 bottom-24 md:bottom-32 z-20 md:max-w-md text-left md:text-right flex flex-col items-start md:items-end gap-3 md:gap-5'>
                {/* Eyebrow */}
                <div className='flex items-center gap-2'>
                  <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
                  <span className='text-white/60 text-[11px] tracking-[0.3em] uppercase'>Consultora estratégica · Bolivia</span>
                </div>

                {/* Subtítulo - qué hacen + para quién */}
                <p className='text-white/80 text-base leading-relaxed'>
                  Marketing, automatización y chatbots con IA para <span className='text-white font-semibold'>PyMEs y emprendedores</span> que quieren atraer más clientes y escalar sin perder el control.
                </p>

                {/* CTA primario destacado */}
                <CtaButton href="#contacto">Agendá una llamada gratuita</CtaButton>

                {/* Trust signal */}
                <span className='text-white/40 text-[10px] tracking-[0.25em] uppercase'>
                  Respuesta en 24hs · Sin compromiso
                </span>
              </div>

            </div>

            {/* Contenedor de todo lo que se apila sobre el hero.
                overflow-x-clip (NO overflow-hidden) — necesario para que los glows
                ambientales (-left-40/-right-40) no rompan el ancho, pero sin crear
                scroll-container que rompa el `lg:sticky` de la sección Método. */}
            <div className='relative z-10 bg-[#050505] overflow-clip'>

            {/* Glows ambientales distribuidos en el contenido */}
            <div className='absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
            <div className='absolute top-[22%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>
            <div className='absolute top-[38%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none'></div>
            <div className='absolute top-[52%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none'></div>
            <div className='absolute top-[68%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[190px] pointer-events-none'></div>
            <div className='absolute top-[82%] right-1/4 w-128 h-128 bg-[#83C400]/12 rounded-full blur-[170px] pointer-events-none'></div>
            <div className='absolute top-[92%] left-1/3 w-120 h-120 bg-[#83C400]/10 rounded-full blur-[160px] pointer-events-none'></div>


            {/* Sección Social Proof - logos clientes */}

            <div id="nosotros" ref={addSection} className='w-full px-6 md:px-12 py-20 md:py-32'>

              {/* Header minimal: label + counter */}
              <motion.div
                className='flex items-center justify-between mb-12'
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className='flex items-center gap-2'>
                  <span className='w-2 h-2 bg-[#83C400] rounded-full animate-pulse'></span>
                  <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase title'>+50 empresas confían en nosotros</span>
                </div>
                <span className='text-white/30 text-[11px] tracking-[0.3em] uppercase hidden md:inline'>
                  Bolivia · LATAM
                </span>
              </motion.div>

              {/* Statement editorial: contexto + diferencial */}
              <motion.div
                className='grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-12 mb-14 items-end'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.7 }}
              >
                <h2 className='text-white title uppercase leading-[1.1]' style={{ fontSize: 'clamp(2rem, 3.8vw, 3.75rem)' }}>
                  Más de 100 empresas<br />han{' '}
                  <motion.span
                    className='px-1 md:px-2 rounded-sm [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                    style={{
                      backgroundImage: 'linear-gradient(#83C400, #83C400)',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: '100% 0',
                    }}
                    initial={{ backgroundSize: '0% 100%', color: '#83C400' }}
                    whileInView={{ backgroundSize: '100% 100%', color: '#000000' }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{
                      duration: 0.9,
                      ease: [0.65, 0, 0.35, 1],
                      delay: 0.35,
                      color: { duration: 0.35, delay: 0.85 },
                    }}
                  >
                    confiado en nosotros
                  </motion.span>
                </h2>
                <p className='text-white/60 text-base leading-relaxed max-w-md md:justify-self-end'>
                  Más de 100 proyectos ejecutados en Bolivia y LATAM. Resultados medibles, no promesas.
                </p>
              </motion.div>

              {/* Marquee de logos */}
              <div className='w-full h-px bg-white/10 mb-10'></div>
              <div className='relative overflow-hidden'>
                <div className="pointer-events-none absolute left-0 top-0 h-full w-32 bg-linear-to-r from-[#050505] to-transparent z-10" />
                <div className="pointer-events-none absolute right-0 top-0 h-full w-32 bg-linear-to-l from-[#050505] to-transparent z-10" />
                <div className='scroll-left flex items-center gap-20 w-max'>
                  {[...Array(2)].map((_, groupIdx) => (
                    <div key={groupIdx} className='flex items-center gap-20 pr-20'>
                      {clientLogos.map((logo, i) => (
                        <img
                          key={i}
                          src={logo.src}
                          alt={`Logo de ${logo.name}, cliente de Quimera Group`}
                          loading='lazy'
                          decoding='async'
                          // Caja fija: sin alto declarado, cada logo que carga
                          // cambia el alto de la fila y empuja la página (CLS).
                          className='w-28 h-28 object-contain opacity-40 hover:opacity-100 transition-opacity shrink-0'
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>


            {/* Selected Work */}
            <div ref={addSection} className='w-full mt-20 md:mt-32 px-6 md:px-12 lg:px-16'>
              {/* Título editorial grande - reveal letra por letra */}
              <div className='mb-8'>
                <div className='flex justify-center flex-wrap'>
                  {"PROYECTOS".split("").map((char, i) => (
                    <motion.span
                      key={i}
                      className='text-white title inline-block leading-none'
                      style={{ fontSize: 'clamp(4rem, 13vw, 14rem)' }}
                      initial={{ opacity: 0, y: 60 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {char}
                    </motion.span>
                  ))}
                </div>
                <motion.div
                  className='w-28 h-1 bg-[#83C400] mt-1 mx-auto'
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.55, ease: "easeOut" }}
                  style={{ originX: 0.5 }}
                />
              </div>

              {/* Grid de proyectos — 1 por categoría */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
                {[
                  {
                    video: asset("src/assets/contenido/tu-estilo-favorito/tu-estilo1.mp4"),
                    num: "01",
                    category: "Contenido",
                    year: "2026",
                    title: "Tu Estilo Favorito",
                    desc: "Producción audiovisual y dirección creativa para campañas en redes."
                  },
                  {
                    img: asset("src/assets/webs/shiva/image.webp"),
                    num: "02",
                    category: "Web",
                    year: "2025",
                    title: "Shiba",
                    desc: "Dos sitios para el grupo Shiba, IKA y LTR — webs rápidas optimizadas para conversión por WhatsApp."
                  },
                  {
                    img: asset("src/assets/automatizaciones/boliviafitness/mockupbolivia.webp"),
                    num: "03",
                    category: "Automatización con IA",
                    year: "2026",
                    title: "Bolivia Fitness",
                    desc: "Chatbot de atención y venta que muestra catálogo, registra pedidos y sincroniza con Lovable."
                  },
                  {
                    img: asset("src/assets/branding/portada-dudu.webp"),
                    num: "04",
                    category: "Branding",
                    year: "2026",
                    title: "Dudu Service",
                    desc: "Identidad visual y sistema de marca."
                  },
                ].map((project, i) => {
                  const fullProject = findProject(project.title, project.category)
                  return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                  >
                    <button
                      type='button'
                      onClick={() => fullProject && setSelectedProject(fullProject)}
                      data-cursor="ver"
                      className='relative rounded-2xl overflow-hidden group cursor-pointer aspect-[4/3.4] block w-full text-left'
                    >
                      {project.video ? (
                        <video
                          src={project.video}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload='metadata'
                          className='absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105'
                        />
                      ) : (
                        <img src={project.img} alt={project.title} loading='lazy' decoding='async' className='absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105' />
                      )}
                      <div className='absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent'></div>
                      <div className='absolute top-6 left-6 flex gap-2'>
                        <span className='text-white/80 text-xs bg-black/40 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1'>{project.category}</span>
                        <span className='text-white/80 text-xs bg-black/40 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1'>{project.year}</span>
                      </div>
                      <div className='absolute top-6 right-6 w-12 h-12 rounded-full bg-[#83C400] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500'>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className='w-5 h-5 text-black' fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M7 17L17 7M7 7h10v10"/>
                        </svg>
                      </div>
                      <div className='absolute bottom-0 left-0 right-0 p-8'>
                        <p className='text-[#83C400] text-sm title mb-2'>{project.num} — Proyecto</p>
                        <h3 className='text-white text-3xl title leading-tight'>{project.title}</h3>
                        <p className='text-white/60 text-sm mt-3 max-w-md'>{project.desc}</p>
                      </div>
                    </button>
                  </motion.div>
                  )
                })}
              </div>

              {/* CTA Ver todos */}
              <motion.div
                className='flex justify-center mt-10 md:mt-14'
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5 }}
              >
                <Link
                  to='/proyectos'
                  className='group inline-flex items-center gap-3 bg-white/5 hover:bg-[#83C400] text-white hover:text-black font-semibold py-3 pl-7 pr-3 rounded-full border border-white/10 hover:border-[#83C400] transition-colors duration-300'
                >
                  <span>Ver todos los proyectos</span>
                  <span className='w-9 h-9 rounded-full bg-[#83C400] group-hover:bg-black flex items-center justify-center transition-colors'>
                    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' className='w-4 h-4 text-black group-hover:text-[#83C400] transition-colors' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                      <path d='M7 17L17 7M7 7h10v10' />
                    </svg>
                  </span>
                </Link>
              </motion.div>
            </div>

            <div ref={addSection} className='w-full mt-20 md:mt-32 px-6 md:px-12 lg:px-16'>
              {/* Header editorial */}
              <motion.div
                className='flex flex-col gap-10 mb-24'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
              >
                {/* Eyebrow consistente */}
                <div className='flex items-center gap-3'>
                  <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                  <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Servicios</span>
                </div>

                {/* Statement principal: título izquierda + descripción derecha */}
                <div className='grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8 md:gap-12 items-end'>
                  <h2 className='text-white title uppercase leading-[1.05]' style={{ fontSize: 'clamp(1.75rem, 3.2vw, 3.25rem)' }}>
                    Cada servicio existe<br />para una sola cosa
                  </h2>
                  <p className='text-white/60 text-base leading-relaxed max-w-md md:justify-self-end'>
                    Hacer que tu negocio venda más, escale<br />más rápido y dependa menos de vos.
                  </p>
                </div>
              </motion.div>

              {/* Servicios con efecto FlowingMenu.
                  `title` es el texto estático; `marquee` (opcional) es lo que
                  scrollea la banda verde al hacer hover — si no se define, usa
                  el título. Así Publicidad muestra las plataformas solo en hover. */}
              <div className='flex flex-col'>
                {([
                  {
                    title: "Desarrollo Web",
                    image: asset("src/assets/web.webp"),
                    tags: ["Landing Pages", "E-commerce", "UI/UX", "Velocidad"]
                  },
                  {
                    title: "Publicidad Digital",
                    marquee: "Publicidad Digital · Google · Meta · TikTok",
                    image: asset("src/assets/ads.webp"),
                    tags: ["Google Ads", "Meta Ads", "Optimización", "ROI"]
                  },
                  {
                    title: "Gestión de Contenido y Redes",
                    image: asset("src/assets/redes.webp"),
                    tags: ["Estrategia", "Community", "Reportes", "Calendarios"]
                  },
                  {
                    title: "Automatización con IA",
                    image: asset("src/assets/marketign.webp"),
                    tags: ["Chatbots", "Flujos", "CRM", "Integraciones"]
                  },
                  {
                    title: "Identidad de Marca",
                    image: asset("src/assets/redes.webp"),
                    tags: ["Logo", "Sistema Visual", "Tono de Voz", "Brand Book"]
                  },
                ] as { title: string; marquee?: string; image: string; tags: string[] }[]).map((service, i) => (
                  <FlowingMenuRow
                    key={i}
                    text={service.marquee ?? service.title}
                    image={service.image}
                  >
                    <motion.div
                      className='py-8 md:py-12 flex flex-col md:grid md:grid-cols-[2fr_1fr] gap-6 md:gap-12 md:items-center cursor-pointer'
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                    >
                      <h3 className='text-white title font-bold tracking-tight' style={{ fontSize: 'clamp(2rem, 6vw, 4.5rem)' }}>
                        {service.title}
                      </h3>
                      <div className='grid grid-cols-2 gap-x-4 md:gap-x-8 gap-y-3'>
                        {service.tags.map((tag, j) => (
                          <div key={j} className='flex items-center gap-2 text-white/70'>
                            <span className='text-[#83C400] text-lg leading-none'>+</span>
                            <span className='text-base'>{tag}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </FlowingMenuRow>
                ))}
                <div className='border-t border-white/10'></div>
              </div>
            </div>

            {/* CTA mid-page */}
            <div className='w-full px-6 md:px-12 lg:px-16 py-20 md:py-32'>
              <motion.div
                className='relative w-full rounded-3xl border border-white/10 overflow-hidden p-14 md:p-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-12'
                style={{ background: 'linear-gradient(135deg, #0a1205 0%, #050505 60%)' }}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.7 }}
              >
                {/* Glow decorativo */}
                <div className='absolute -top-32 -right-32 w-96 h-96 bg-[#83C400]/20 rounded-full blur-[120px] pointer-events-none'></div>

                <div className='relative flex flex-col gap-4 max-w-xl'>
                  <div className='flex items-center gap-2'>
                    <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                    <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Empezá hoy</span>
                  </div>
                  <h3 className='text-white title uppercase leading-[1.1]' style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
                    ¿Listo para construir<br />un sistema{' '}
                    <motion.span
                      className='px-1 md:px-2 rounded-sm [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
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
                      que escale?
                    </motion.span>
                  </h3>
                  <p className='text-white/60 text-sm max-w-md'>
                    15 minutos. Sin compromiso. Analizamos tu negocio y construimos juntos el plan.
                  </p>
                </div>

                <DrawerButton
                  href="#contacto"
                  label='Agendá una llamada'
                  topText='Diagnóstico gratis...'
                  bottomText='...en 15 minutos'
                  className='relative shrink-0 self-center md:self-auto'
                />
              </motion.div>
            </div>

            {/* Sección Método - sticky left + timeline derecha */}
            <div id="metodo" ref={addSection} className='w-full px-6 md:px-12 lg:px-16 py-20 md:py-32'>
              <div className='flex flex-col lg:flex-row gap-12 lg:gap-24'>

                {/* Columna izquierda - sticky en desktop */}
                <div className='w-full lg:w-1/3 lg:sticky lg:top-32 self-start h-fit'>
                  <div className='flex items-center gap-2 mb-6'>
                    <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                    <span className='text-white/50 text-xs tracking-[0.25em] uppercase'>Proceso</span>
                  </div>
                  <h2 className='text-white title leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4.5rem)' }}>
                    Cómo<br />trabajamos
                  </h2>
                  <p className='text-white/50 text-sm leading-relaxed mt-6 max-w-xs'>
                    Cuatro pasos claros. Sin sorpresas, sin demoras. De la idea al crecimiento.
                  </p>
                  <a href="#contacto" className='mt-8 inline-flex items-center gap-2 text-white hover:text-[#83C400] transition-colors text-sm'>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-[#83C400]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                    <span className='font-semibold'>Hablemos</span>
                  </a>
                </div>

                {/* Columna derecha - timeline */}
                <div className='flex-1 flex flex-col relative pl-6 md:pl-12 lg:pl-16'>
                  {/* Línea vertical */}
                  <div className='absolute left-2 md:left-4 top-0 bottom-0 w-px bg-white/10'></div>

                  {[
                    {
                      num: '01',
                      title: 'Descubrir',
                      icon: Compass,
                      desc: 'Entendemos tu negocio, tu cliente y qué te frena.',
                      items: [
                        'Diagnóstico estratégico',
                        'Análisis de competencia',
                        'Plan de acción',
                      ]
                    },
                    {
                      num: '02',
                      title: 'Diseñar',
                      icon: Wand2,
                      desc: 'Convertimos la estrategia en piezas que comunican y venden.',
                      items: [
                        'Identidad y mensajes',
                        'Wireframes y prototipos',
                        'Sistema de diseño',
                      ]
                    },
                    {
                      num: '03',
                      title: 'Construir',
                      icon: Code2,
                      desc: 'Implementamos con precisión: sin atajos, sin sorpresas.',
                      items: [
                        'Desarrollo y QA',
                        'Automatizaciones e integraciones',
                        'Deploy y puesta en marcha',
                      ]
                    },
                    {
                      num: '04',
                      title: 'Escalar',
                      icon: TrendingUp,
                      desc: 'Medimos lo que funciona y lo multiplicamos.',
                      items: [
                        'Reportes de performance',
                        'Optimización continua',
                        'Soporte y crecimiento',
                      ]
                    },
                  ].map((step, i) => {
                    const Icon = step.icon
                    return (
                    <motion.div
                      key={i}
                      className='group relative pl-8 md:pl-12 lg:pl-16 py-12 md:py-24 flex flex-col gap-6'
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-100px' }}
                      transition={{ duration: 0.6 }}
                    >
                      {/* Dot en la línea */}
                      <div className='absolute left-2 md:left-4 top-14 md:top-20 -translate-x-1/2 w-3 h-3 rounded-full bg-[#83C400]'></div>

                      <div className='flex items-center gap-4'>
                        {/* Icono */}
                        <div className='w-14 h-14 rounded-full border border-[#83C400]/40 bg-[#83C400]/5 flex items-center justify-center group-hover:bg-[#83C400] group-hover:border-[#83C400] transition-all duration-500'>
                          <Icon className='w-6 h-6 text-[#83C400] group-hover:text-black transition-colors duration-500' strokeWidth={1.5} />
                        </div>
                        <span className='text-[#83C400] text-sm title tracking-widest'>[{step.num}]</span>
                      </div>

                      <div className='flex items-center gap-5 mt-2'>
                        <h3 className='text-white title leading-none' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
                          {step.title}
                        </h3>
                        <div className='w-10 h-0.5 bg-[#83C400] origin-left scale-x-100 group-hover:scale-x-150 transition-transform duration-500'></div>
                      </div>

                      <p className='text-white/60 text-base leading-relaxed max-w-lg mt-2'>
                        {step.desc}
                      </p>

                      <ul className='flex flex-col gap-2 mt-2'>
                        {step.items.map((item, j) => (
                          <li key={j} className='text-white/50 text-sm flex items-center gap-3'>
                            <span className='w-4 h-px bg-[#83C400]/60'></span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Sección Problema → Solución (statement tipográfico con stickers) */}
            <div className='w-full pt-20 pb-20 md:pt-32 md:pb-32 px-6 md:px-12 lg:px-16'>
              <div className='border-t border-white/10 mb-10 md:mb-16'></div>

              <div className='relative max-w-6xl mx-auto py-8 md:py-14'>

                {/* Doodle: espiral girando (arriba derecha) */}
                <motion.div
                  className='absolute top-0 right-2 md:top-2 md:right-10 pointer-events-none'
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  aria-hidden='true'
                >
                  <motion.svg
                    viewBox='0 0 24 24'
                    className='w-9 h-9 md:w-14 md:h-14 text-[#83C400]'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.6'
                    strokeLinecap='round'
                    animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                  >
                    <path d='M12 12 m -0.5 0 a 0.5 0.5 0 0 1 1 0 a 1.5 1.5 0 0 1 -3 0 a 2.5 2.5 0 0 1 5 0 a 3.5 3.5 0 0 1 -7 0 a 4.5 4.5 0 0 1 9 0 a 5.5 5.5 0 0 1 -11 0' />
                  </motion.svg>
                </motion.div>

                {/* Doodle: espiral chica (abajo izquierda) */}
                <motion.div
                  className='absolute bottom-2 left-0 md:bottom-6 md:left-2 pointer-events-none'
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  aria-hidden='true'
                >
                  <motion.svg
                    viewBox='0 0 24 24'
                    className='w-7 h-7 md:w-10 md:h-10 text-[#83C400]/70'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.6'
                    strokeLinecap='round'
                    animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                    transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                  >
                    <path d='M12 12 m -0.5 0 a 0.5 0.5 0 0 1 1 0 a 1.5 1.5 0 0 1 -3 0 a 2.5 2.5 0 0 1 5 0 a 3.5 3.5 0 0 1 -7 0 a 4.5 4.5 0 0 1 9 0 a 5.5 5.5 0 0 1 -11 0' />
                  </motion.svg>
                </motion.div>

                {/* Doodle: triángulo ▼ (arriba, tras el eyebrow) */}
                <motion.svg
                  viewBox='0 0 24 24'
                  className='hidden md:block absolute -top-1 left-1/3 w-4 h-4 text-[#83C400] pointer-events-none'
                  fill='currentColor'
                  aria-hidden='true'
                  initial={{ opacity: 0, y: -10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <path d='M12 20 L4 6 L20 6 Z' />
                </motion.svg>

                {/* Doodle: triángulo ▲ (abajo derecha del statement) */}
                <motion.svg
                  viewBox='0 0 24 24'
                  className='hidden md:block absolute bottom-24 right-16 w-4 h-4 text-[#83C400] pointer-events-none rotate-12'
                  fill='currentColor'
                  aria-hidden='true'
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                >
                  <path d='M12 4 L20 18 L4 18 Z' />
                </motion.svg>

                {/* Eyebrow */}
                <motion.div
                  className='flex items-center justify-center gap-2 mb-8 md:mb-10'
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                  <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Si esto te suena familiar</span>
                </motion.div>

                {/* Statement tipográfico con highlight + stickers */}
                <motion.h2
                  className='relative text-white title leading-[1.15] mx-auto text-center'
                  style={{ fontSize: 'clamp(2rem, 5.2vw, 4rem)' }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                >
                  <span className='block'>
                    <span className='bg-[#83C400] text-black px-2 md:px-3 rounded-lg md:rounded-xl inline-block -rotate-1'>Arreglamos</span>{' '}
                    anuncios, <Sticker label='Estrategia primero' rotate={7} delay={0.35} />
                  </span>
                  <span className='block mt-1 md:mt-2'>
                    procesos y webs que te frenan. <Sticker label='Datos, no humo' rotate={-5} delay={0.55} />
                  </span>
                  <span className='block mt-1 md:mt-2'>
                    De la <em className='font-bold'>idea</em> a la <em className='font-bold'>ejecución</em>. <Sticker label='Hecho para escalar' rotate={6} delay={0.75} />
                  </span>
                </motion.h2>

                {/* CTA */}
                <motion.div
                  className='flex flex-col items-center gap-4 mt-10 md:mt-14'
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <CtaButton href="#contacto">Contame tu caso</CtaButton>
                  <span className='text-white/40 text-[10px] tracking-[0.25em] uppercase'>
                    Diagnóstico gratuito · 15 min
                  </span>
                </motion.div>

              </div>

              <div className='border-t border-white/10 mt-10 md:mt-16'></div>
            </div>


            {/* Sección Impacto - diseño premium minimal */}
            <div ref={addSection} className='w-full px-6 md:px-12 lg:px-16 pt-24 pb-28 md:pt-40 md:pb-44'>

              {/* Header minimal: eyebrow + título */}
              <motion.div
                className='flex flex-col gap-6 mb-32'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
              >
                <div className='flex items-center gap-3'>
                  <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                  <span className='text-white/50 text-xs tracking-[0.3em] uppercase'>Resultados</span>
                </div>
                <h2 className='text-white title uppercase leading-[0.85]' style={{ fontSize: 'clamp(3rem, 7vw, 8rem)' }}>
                  Números<br />que hablan
                </h2>
              </motion.div>

              {/* Stats: 4 columnas con números enormes + dividers verticales */}
              <div className='grid grid-cols-2 md:grid-cols-4 border-t border-white/10'>
                {[
                  { num: '+100', label: 'Proyectos' },
                  { num: '98%', label: 'Satisfacción' },
                  { num: '+50', label: 'Marcas' },
                  { num: '+100%', label: 'Crecimiento' },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    className='pt-8 md:pt-12 pb-2 px-4 md:px-8 first:pl-0 flex flex-col gap-6 md:gap-10 border-l border-white/10 first:border-l-0 nth-3:border-l-0 nth-3:md:border-l'
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                  >
                    <span className='text-white/30 text-[11px] tracking-[0.3em]'>0{i + 1}</span>
                    <h3 className='text-white title leading-[0.85] tabular-nums' style={{ fontSize: 'clamp(3rem, 8vw, 9rem)' }}>
                      <CountUp value={stat.num} delay={i * 0.1} />
                    </h3>
                    <p className='text-white/50 text-xs uppercase tracking-[0.25em] mt-auto'>{stat.label}</p>
                  </motion.div>
                ))}
              </div>

            </div>

            {/* CTA Final - Haz que el tuyo cobre vida */}
            <div id="contacto" className='w-full px-4 md:px-8 pb-8'>
              <motion.div
                className='relative w-full rounded-3xl overflow-hidden'
                style={{ minHeight: '90vh' }}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
              >
                {/* Video de fondo */}
                <video
                  src={matrixVideo}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload='metadata'
                  className='absolute inset-0 w-full h-full object-cover'
                />
                <div className='absolute inset-0 bg-black/55'></div>

                {/* Texto bottom-left */}
                <div className='absolute bottom-6 md:bottom-14 left-6 md:left-14 right-6 md:right-auto'>
                  <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>Contacta con nosotros</span>
                  <h2 className='text-white title uppercase leading-[0.92] mt-3' style={{ fontSize: 'clamp(2rem, 6vw, 7rem)' }}>
                    <span className='block'>
                      <span className='relative inline-block bg-[#83C400] text-black px-2 md:px-4 rounded-sm'>
                        Hablemos
                        <svg
                          viewBox='0 0 24 24'
                          className='absolute -top-[0.14em] -right-[0.16em] w-[0.18em] h-[0.18em] text-[#83C400]'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          strokeLinecap='round'
                          aria-hidden='true'
                        >
                          <path d='M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1' />
                        </svg>
                      </span>{' '}
                      de tu
                    </span>
                    <span className='block'>próximo proyecto</span>
                  </h2>
                </div>

                {/* Botón bottom-right — solo desktop (en mobile ocuparía espacio del título) */}
                <div className='hidden md:block absolute bottom-14 right-14'>
                  <CtaButton href="#contacto">Empezá tu proyecto</CtaButton>
                </div>
              </motion.div>
            </div>

            <FooterHome />
            </div>
          </div>

          {/* Sheet del proyecto seleccionado — mismo patrón que en /proyectos */}
          <ProjectSheet project={selectedProject} onClose={() => setSelectedProject(null)} />
        </>
    )
}