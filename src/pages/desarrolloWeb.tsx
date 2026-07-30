import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageHero } from "../components/PageHero"
import { PageMeta } from "../components/PageMeta"
import { ProcessTimeline } from "../components/ProcessTimeline"
import { CountUp } from "../components/CountUp"
import { motion } from "motion/react"
import {
  Code2,
  Gauge, Search, Smartphone, Database, LineChart,
  Compass, PenTool, Rocket,
} from "lucide-react"
import { CtaButton } from "../components/CtaButton"
import webVideo from "../assets/web-kristel.mp4"
import webImg from "../assets/web.webp"
import matrixVideo from "../assets/matrix.mp4"
import { asset } from "../utils/asset"
import { projects } from "../data/projects"
import { FaqSection } from "../components/FaqSection"

/** Métricas de resultado. */
const METRICAS = [
  { num: '98', label: 'Lighthouse Score' },
  { num: '<2s', label: 'Tiempo de carga' },
  { num: '+100', label: 'Webs entregadas' },
  { num: '100%', label: 'Responsive' },
]

/** Qué ofrecemos. */
const OFRECEMOS = [
  { icon: PenTool, label: 'Diseño UI/UX' },
  { icon: Code2, label: 'Desarrollo Web' },
  { icon: Smartphone, label: 'Responsive' },
  { icon: Search, label: 'SEO' },
  { icon: Gauge, label: 'Optimización de velocidad' },
  { icon: Database, label: 'CMS' },
  { icon: LineChart, label: 'Analytics' },
]

/** Proceso de trabajo. */
const PROCESO = [
  { icon: Compass, num: '01', title: 'Estrategia', desc: 'Definimos objetivos, arquitectura de información y referencias visuales.' },
  { icon: PenTool, num: '02', title: 'Diseño', desc: 'Wireframes y UI/UX de alta fidelidad, aprobados antes de escribir una línea de código.' },
  { icon: Code2, num: '03', title: 'Desarrollo', desc: 'Código limpio, responsive y optimizado. SEO y performance desde el inicio.' },
  { icon: Rocket, num: '04', title: 'Lanzamiento', desc: 'Deploy, analítica configurada, capacitación y optimización continua.' },
]

/** Casos web reales — se apilan con efecto sticky al hacer scroll. */
const WEB_CASES = [
  {
    title: 'Quimera Hosting',
    tag: 'Plataforma',
    year: '2026',
    desc: 'Plataforma de hosting con búsqueda de dominios, planes claros y un flujo de contratación sin fricción, optimizado para conversión.',
    image: asset('src/assets/webs/quimerahosting/quimera-hosting.webp'),
    url: 'https://quimerahosting.com/',
  },
  {
    title: 'Victlan',
    tag: 'Inmobiliaria',
    year: '2026',
    desc: 'Desarrolladora inmobiliaria con estética arquitectónica y editorial que transmite solidez y visión: "Building better ways to live".',
    image: asset('src/assets/webs/vitlan/vitlan.webp'),
    url: 'https://victlan.com/',
  },
  {
    title: 'Grupo Givera',
    tag: 'Corporativo',
    year: '2026',
    desc: 'Sitio corporativo con 35 años de respaldo en nutrición vegetal y maquinaria agrícola, con catálogo técnico presentado sin fricción.',
    image: asset('src/assets/webs/grupogivera/grupogivera.webp'),
    url: 'https://grupogivera.com/',
  },
]

/** Todas las webs para el slider infinito. */
const WEBS = projects.filter((p) => p.category === 'Web')

export const DesarrolloWebPage = () => {
  return (
    <>
      <PageMeta
        title='Desarrollo y Diseño Web en Bolivia | Quimera Group'
        description='Diseño y desarrollo web en Bolivia: landing pages, sitios corporativos, e-commerce y aplicaciones. Webs rápidas, optimizadas para SEO y pensadas para convertir.'
        path='/diseno-web'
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
        <PageHero
          ghostText='WEB'
          eyebrowLeft='Desarrollo Web · Bolivia'
          eyebrowRight='2026 — Quimera Group'
          titleLine1='Webs que'
          titleLine2='convierten'
          video={{ src: webVideo, label: 'CÓDIGO + DISEÑO' }}
          subtitle={'Diseño premium y código limpio que carga rápido, posiciona en Google\ny transforma visitas en clientes.'}
          ctaText='Cotizá tu proyecto web'
          ctaHref='#contacto'
          marqueeItems={['Landing Pages', 'E-commerce', 'Sitios Corporativos', 'Aplicaciones Web', 'SEO Técnico', 'Diseño UI/UX']}
        />

        {/* ========== QUÉ OFRECEMOS ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-14 md:py-20'>
          {/* Top: título (izq) + imagen (der) */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center'>
            <motion.div
              className='flex flex-col gap-8'
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6 }}
            >
              <div className='flex items-center gap-3'>
                <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Qué ofrecemos</span>
              </div>
              <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4.5rem)' }}>
                Todo lo que tu<br />web <span className='text-[#83C400]'>necesita</span>.
              </h2>
              <p className='text-white/60 text-base md:text-lg leading-relaxed max-w-md'>
                Diseño, ingeniería y estrategia trabajando juntos. Desde el primer boceto hasta la
                analítica en producción, cubrimos cada capa de tu proyecto web para que no tengas
                que coordinar con nadie más.
              </p>
            </motion.div>

            {/* Imagen a la derecha */}
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className='relative aspect-square rounded-3xl overflow-hidden ring-1 ring-white/10 shadow-2xl shadow-black/40'>
                <img src={webImg} alt='Proyecto de desarrollo web de Quimera Group' loading='lazy' className='w-full h-full object-cover' />
                <div className='absolute inset-0 bg-linear-to-tr from-black/70 via-black/10 to-transparent'></div>
                <div className='pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10'></div>
                <span className='absolute top-6 left-6 text-[#83C400] title text-sm tracking-[0.3em]'>[ WEB ]</span>
              </div>
            </motion.div>
          </div>

          {/* Cajas: qué ofrecemos */}
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-12 md:mt-16'>
            {OFRECEMOS.map((o, i) => {
              const Icon = o.icon
              return (
                <motion.div
                  key={i}
                  className='group flex flex-col items-center text-center gap-4 border border-white/10 bg-white/2 rounded-2xl p-5 md:p-6 min-h-36 justify-center transition-colors duration-500 hover:border-[#83C400]/40 hover:bg-white/4'
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: Math.min(i * 0.06, 0.35) }}
                >
                  <div className='w-12 h-12 rounded-xl border border-[#83C400]/30 bg-[#83C400]/5 flex items-center justify-center group-hover:bg-[#83C400]/10 group-hover:scale-110 transition-all duration-500'>
                    <Icon className='w-6 h-6 text-[#83C400]' strokeWidth={1.5} />
                  </div>
                  <span className='text-white/80 text-xs md:text-sm leading-snug'>{o.label}</span>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* ========== CASOS WEB — CARDS APILADAS (STICKY) ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-14 md:py-20'>
          <motion.div
            className='flex flex-col items-center text-center gap-8 mb-16 md:mb-24 max-w-4xl mx-auto'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Casos reales</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 5rem)' }}>
              Webs que ya están<br /><span className='text-[#83C400]'>en línea</span>.
            </h2>
          </motion.div>

          {/* Stack de cards sticky */}
          <div className='flex flex-col gap-6 md:gap-8'>
            {WEB_CASES.map((p, i) => (
              <div
                key={i}
                className='sticky rounded-3xl overflow-hidden ring-1 ring-white/10 shadow-2xl shadow-black/50'
                style={{ top: `${32 + i * 28}px` }}
              >
                <div className='relative h-[70vh] md:h-[90vh]'>
                  <img src={p.image} alt={p.title} loading='lazy' decoding='async' className='absolute inset-0 w-full h-full object-cover' />
                  <div className='absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-black/20'></div>

                  {/* Top: índice + tag */}
                  <div className='absolute top-6 left-6 right-6 flex items-center justify-between'>
                    <span className='text-[#83C400] title text-sm tracking-[0.3em]'>0{i + 1} — Web</span>
                    <span className='text-white/80 text-xs bg-black/40 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 uppercase tracking-widest'>{p.tag}</span>
                  </div>

                  {/* Bottom: título + descripción + CTA */}
                  <div className='absolute bottom-0 left-0 right-0 p-8 md:p-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6'>
                    <div className='max-w-xl flex flex-col gap-3'>
                      <div className='flex items-center gap-3'>
                        <h3 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)' }}>{p.title}</h3>
                        <span className='text-white/50 text-xs tracking-widest mb-1'>{p.year}</span>
                      </div>
                      <p className='text-white/70 text-sm md:text-base leading-relaxed'>{p.desc}</p>
                    </div>
                    <CtaButton href={p.url} target='_blank' rel='noreferrer' arrow='upright' size='sm' className='shrink-0 w-fit'>
                      Ver sitio
                    </CtaButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========== POR QUÉ QUIMERA + SLIDER INFINITO ========== */}
        <section className='py-14 md:py-20 overflow-hidden'>
          <motion.div
            className='px-6 md:px-12 lg:px-16 flex flex-col gap-6 max-w-3xl mb-12 md:mb-16'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Por qué Quimera</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4.5rem)' }}>
              No entregamos webs.<br /><span className='text-[#83C400]'>Entregamos resultados</span>.
            </h2>
            <p className='text-white/60 text-base md:text-lg leading-relaxed'>
              Combinamos diseño premium, código optimizado y estrategia de conversión. Más de 100 sitios
              entregados en Bolivia y LATAM lo respaldan: webs rápidas, seguras y pensadas para vender.
            </p>
          </motion.div>

          {/* Métricas */}
          <div className='px-6 md:px-12 lg:px-16 mb-12 md:mb-16'>
            <div className='grid grid-cols-2 md:grid-cols-4 border-t border-white/10'>
              {METRICAS.map((m, i) => (
                <motion.div
                  key={i}
                  className='pt-8 md:pt-10 pb-2 px-4 md:px-8 first:pl-0 flex flex-col gap-5 md:gap-8 border-l border-white/10 first:border-l-0 nth-3:border-l-0 nth-3:md:border-l'
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                >
                  <span className='text-white/30 text-[11px] tracking-[0.3em]'>0{i + 1}</span>
                  <h3 className='text-white title leading-[0.85] tabular-nums' style={{ fontSize: 'clamp(2.25rem, 5.5vw, 5.5rem)' }}>
                    <CountUp value={m.num} delay={i * 0.1} />
                  </h3>
                  <p className='text-white/50 text-xs uppercase tracking-[0.25em] mt-auto'>{m.label}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Slider infinito de webs — se mueve a la izquierda */}
          <div className='relative overflow-hidden'>
            <div className='pointer-events-none absolute left-0 top-0 h-full w-24 md:w-40 bg-linear-to-r from-[#050505] to-transparent z-10'></div>
            <div className='pointer-events-none absolute right-0 top-0 h-full w-24 md:w-40 bg-linear-to-l from-[#050505] to-transparent z-10'></div>
            <div className='scroll-left flex items-stretch gap-5 w-max'>
              {[...Array(2)].map((_, g) => (
                <div key={g} className='flex items-stretch gap-5 pr-5'>
                  {WEBS.map((p, i) => (
                    <div
                      key={i}
                      className='relative w-80 md:w-120 aspect-3/2 rounded-2xl overflow-hidden shrink-0 group ring-1 ring-white/10'
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        loading='lazy'
                        decoding='async'
                        className='w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105'
                      />
                      <div className='absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent'></div>
                      <span className='absolute bottom-5 left-5 right-5 text-white title uppercase text-xl md:text-2xl leading-tight'>{p.title}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== EL PROCESO ========== */}
        <ProcessTimeline
          eyebrow='Nuestro proceso'
          title='De la idea al lanzamiento'
          description='Cuatro pasos claros. Vos aprobás cada etapa antes de avanzar. Sin sorpresas, sin demoras.'
          steps={PROCESO}
        />

        {/* ========== FAQ (+ schema FAQPage) ========== */}


        <FaqSection slug='diseno-web' />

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

            <div className='absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 md:p-14 md:flex-row md:items-end md:justify-between'>
              <div className='max-w-2xl'>
                <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>Construyamos tu web</span>
                <h2 className='text-white title uppercase leading-[0.9] mt-3' style={{ fontSize: 'clamp(2rem, 4.5vw, 5.5rem)' }}>
                  Tu próxima web<br />empieza acá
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
    </>
  )
}
