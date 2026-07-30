import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageHero } from "../components/PageHero"
import { PageMeta } from "../components/PageMeta"
import { ProcessTimeline } from "../components/ProcessTimeline"
import { CountUp } from "../components/CountUp"
import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
  Bot, Clock, Workflow, Database, Mail, Cable, LayoutDashboard, UserCheck,
  Headset, Compass, Cpu, TrendingUp,
  ArrowUpRight, Plus,
} from "lucide-react"
import { CtaButton } from "../components/CtaButton"
import automationImg from "../assets/automation.webp"
import matrixVideo from "../assets/matrix.mp4"
import { asset } from "../utils/asset"
import { projects } from "../data/projects"
import { FaqSection } from "../components/FaqSection"

/** Qué ofrecemos. */
const OFRECEMOS = [
  { icon: Bot, label: 'Chatbots con IA' },
  { icon: Clock, label: 'Atención 24/7' },
  { icon: Workflow, label: 'Flujos automatizados' },
  { icon: Database, label: 'Integración CRM' },
  { icon: Mail, label: 'Email automation' },
  { icon: Cable, label: 'Conexión de APIs' },
  { icon: LayoutDashboard, label: 'Dashboards en vivo' },
  { icon: UserCheck, label: 'Calificación de leads' },
]

/** Qué automatizamos (acordeón). */
const AUTOMATIZAMOS = [
  {
    icon: Bot,
    title: 'Chatbots de venta',
    desc: 'Atienden, muestran catálogo, responden dudas y cierran ventas por WhatsApp, Instagram o web.',
    tags: ['WhatsApp', 'Instagram', 'Catálogo', 'Cierre de venta'],
  },
  {
    icon: Headset,
    title: 'Atención 24/7',
    desc: 'Respuestas instantáneas a cualquier hora. El bot resuelve lo común y escala a tu equipo cuando hace falta.',
    tags: ['Respuesta inmediata', 'Escalado humano', 'FAQ', 'Sin esperas'],
  },
  {
    icon: Workflow,
    title: 'Flujos y procesos',
    desc: 'Automatizamos tareas repetitivas: registros, seguimientos, notificaciones y reportes.',
    tags: ['Registros', 'Seguimientos', 'Notificaciones', 'Reportes'],
  },
  {
    icon: Database,
    title: 'Integraciones y CRM',
    desc: 'Conectamos tus herramientas: CRM, Google Sheets, GoHighLevel, APIs. Todo tu negocio hablando el mismo idioma.',
    tags: ['CRM', 'Sheets', 'GoHighLevel', 'APIs'],
  },
]

/** Métricas de resultado. */
const METRICAS = [
  { num: '+15', label: 'Bots activos' },
  { num: '3', label: 'Canales' },
  { num: '+50', label: 'Marcas' },
  { num: '+100%', label: 'Eficiencia' },
]

/** Proceso de trabajo. */
const PROCESO = [
  { icon: Compass, num: '01', title: 'Diagnóstico', desc: 'Mapeamos tus procesos y detectamos qué tareas se pueden automatizar.' },
  { icon: Workflow, num: '02', title: 'Diseño del flujo', desc: 'Diseñamos la lógica del bot o automatización y sus integraciones.' },
  { icon: Cpu, num: '03', title: 'Implementación', desc: 'Construimos, conectamos tus herramientas y probamos cada escenario.' },
  { icon: TrendingUp, num: '04', title: 'Optimización', desc: 'Medimos, ajustamos las respuestas y escalamos lo que funciona.' },
]

/** Mockups reales de chatbots para el slider infinito. */
const MOCKUPS = projects
  .filter((p) => p.category === 'Automatización con IA')
  .map((p) => p.image)

export const AutomatizacionPage = () => {
  const [active, setActive] = useState(0)

  return (
    <>
      <PageMeta
        title='Automatización con IA y Chatbots en Bolivia | Quimera Group'
        description='Automatización con inteligencia artificial en Bolivia: chatbots de WhatsApp, flujos automáticos e integraciones con CRM. Tu negocio atendiendo y vendiendo 24/7.'
        path='/automatizacion-ia'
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
          ghostText='IA'
          eyebrowLeft='Automatización con IA · Bolivia'
          eyebrowRight='2026 — Quimera Group'
          titleLine1='Tu negocio'
          titleLine2='nunca duerme'
          video={{ src: asset('src/assets/ia - kristel.mp4'), label: 'IA EN ACCIÓN' }}
          subtitle={'Chatbots con IA, flujos automáticos e integraciones que atienden, venden\ny liberan a tu equipo de lo repetitivo.'}
          ctaText='Automatizá tu negocio'
          ctaHref='#contacto'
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
                Tu equipo, libre de<br />lo <span className='text-[#83C400]'>repetitivo</span>.
              </h2>
              <p className='text-white/60 text-base md:text-lg leading-relaxed max-w-md'>
                Chatbots inteligentes y automatizaciones que atienden, venden y organizan tu operación
                mientras tu equipo se enfoca en cerrar. Sin código, sin fricción, funcionando siempre.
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
                <img src={automationImg} alt='Automatización con IA de Quimera Group' loading='lazy' className='w-full h-full object-cover' />
                <div className='absolute inset-0 bg-linear-to-tr from-black/70 via-black/10 to-transparent'></div>
                <div className='pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10'></div>
                <span className='absolute top-6 left-6 text-[#83C400] title text-sm tracking-[0.3em]'>[ IA ]</span>
              </div>
            </motion.div>
          </div>

          {/* Cajas: qué ofrecemos */}
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4 mt-12 md:mt-16'>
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

        {/* ========== QUÉ AUTOMATIZAMOS (acordeón) ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-14 md:py-20'>
          <motion.div
            className='flex flex-col gap-8 mb-14 md:mb-20 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Qué automatizamos</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 5rem)' }}>
              Todo lo repetitivo,<br />en <span className='text-[#83C400]'>piloto automático</span>.
            </h2>
          </motion.div>

          {/* Acordeón: el item activo se agranda, se resalta y revela su contenido */}
          <div className='border-b border-white/10'>
            {AUTOMATIZAMOS.map((a, i) => {
              const Icon = a.icon
              const isActive = active === i
              return (
                <div
                  key={i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className='group border-t border-white/10 cursor-pointer'
                >
                  {/* Fila principal */}
                  <div className='flex items-center justify-between gap-4 py-6 md:py-8'>
                    <div className='flex items-center gap-4 md:gap-6 min-w-0'>
                      <div className={`shrink-0 w-11 h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors duration-500 ${isActive ? 'bg-[#83C400] text-black' : 'border border-white/15 text-[#83C400]'}`}>
                        <Icon className='w-5 h-5 md:w-6 md:h-6' strokeWidth={1.5} />
                      </div>
                      <h3
                        className={`title uppercase leading-none ${isActive ? 'text-[#83C400]' : 'text-white/45 group-hover:text-white/70'}`}
                        style={{
                          fontSize: isActive ? 'clamp(2rem, 5vw, 4rem)' : 'clamp(1.5rem, 3.5vw, 2.5rem)',
                          transition: 'font-size 0.45s cubic-bezier(0.22,1,0.36,1), color 0.4s ease',
                        }}
                      >
                        {a.title}
                      </h3>
                    </div>
                    <div className={`shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-[#83C400] text-black' : 'border border-white/15 text-white/50 group-hover:text-white'}`}>
                      {isActive
                        ? <ArrowUpRight className='w-5 h-5' strokeWidth={2} />
                        : <Plus className='w-5 h-5' strokeWidth={2} />}
                    </div>
                  </div>

                  {/* Contenido revelado */}
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className='overflow-hidden'
                      >
                        <div className='pb-8 md:pb-10 md:pl-18 flex flex-col md:flex-row md:items-end md:justify-between gap-6'>
                          <p className='text-white/60 text-base md:text-lg leading-relaxed max-w-xl'>{a.desc}</p>
                          <div className='flex flex-wrap gap-2 shrink-0'>
                            {a.tags.map((tag, j) => (
                              <span key={j} className='text-white/70 text-xs border border-white/10 rounded-full px-3 py-1'>
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </section>

        {/* ========== POR QUÉ QUIMERA + SLIDER DE MOCKUPS ========== */}
        <section className='py-14 md:py-20 overflow-hidden'>
          <motion.div
            className='px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 lg:items-end mb-12 md:mb-16'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            {/* Izquierda: eyebrow + título */}
            <div className='flex flex-col gap-6'>
              <div className='flex items-center gap-3'>
                <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Por qué Quimera</span>
              </div>
              <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4.5rem)' }}>
                No vendemos bots.<br /><span className='text-[#83C400]'>Vendemos tiempo</span>.
              </h2>
            </div>

            {/* Derecha: descripción */}
            <p className='text-white/60 text-base md:text-lg leading-relaxed lg:pb-2 max-w-md lg:ml-auto'>
              Automatizaciones a medida, con intervención humana cuando hace falta y datos que quedan
              registrados. Más de 15 bots funcionando en Bolivia y LATAM: menos tareas manuales, más ventas.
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

          {/* Slider infinito de mockups — se mueve a la izquierda */}
          <div className='relative overflow-hidden'>
            <div className='pointer-events-none absolute left-0 top-0 h-full w-24 md:w-40 bg-linear-to-r from-[#050505] to-transparent z-10'></div>
            <div className='pointer-events-none absolute right-0 top-0 h-full w-24 md:w-40 bg-linear-to-l from-[#050505] to-transparent z-10'></div>
            <div className='scroll-left flex items-stretch gap-5 w-max'>
              {[...Array(2)].map((_, g) => (
                <div key={g} className='flex items-stretch gap-5 pr-5'>
                  {MOCKUPS.map((src, i) => (
                    <div
                      key={i}
                      className='relative w-56 md:w-72 aspect-4/5 rounded-2xl overflow-hidden shrink-0 group ring-1 ring-white/10'
                    >
                      <img
                        src={src}
                        alt={`Chatbot con IA de Quimera Group ${i + 1}`}
                        loading='lazy'
                        decoding='async'
                        className='w-full h-full object-cover transition-transform duration-700 group-hover:scale-105'
                      />
                      <div className='pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl'></div>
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
          title='Del proceso al piloto automático'
          description='Cuatro pasos claros. Configuramos todo por vos y te capacitamos para administrarlo.'
          steps={PROCESO}
        />

        {/* ========== FAQ (+ schema FAQPage) ========== */}


        <FaqSection slug='automatizacion-ia' />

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
                <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>El futuro es ahora</span>
                <h2 className='text-white title uppercase leading-[0.9] mt-3' style={{ fontSize: 'clamp(2rem, 4.5vw, 5.5rem)' }}>
                  Que la IA trabaje<br />por vos
                </h2>
              </div>

              <CtaButton href='#contacto' className='w-fit shrink-0'>
                Automatizá hoy
              </CtaButton>
            </div>
          </motion.div>
        </section>

        <FooterHome />
      </div>
    </>
  )
}
