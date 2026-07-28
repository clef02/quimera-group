import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { CountUp } from "../components/CountUp"
import { motion } from "motion/react"
import { ArrowUpRight, Sparkles } from "lucide-react"
import { CtaButton } from "../components/CtaButton"
import matrixVideo from "../assets/matrix.mp4"
import { asset } from "../utils/asset"

const principios = [
  {
    num: '01',
    title: 'Resultados, no promesas.',
    desc: 'Cada acción se mide. Si no genera clientes, ventas o tiempo recuperado, no es estrategia. Es ruido.',
  },
  {
    num: '02',
    title: 'Sistemas, no parches.',
    desc: 'No hacemos campañas sueltas. Construimos infraestructura que escala mientras dormís.',
  },
  {
    num: '03',
    title: 'Datos, no opiniones.',
    desc: 'Cada decisión está respaldada por números. La intuición es buena para empezar, no para escalar.',
  },
  {
    num: '04',
    title: 'Procesos, no improvisación.',
    desc: 'Lo que se repite, se automatiza. Lo que se decide una vez, se documenta. Lo que escala, se mide.',
  },
]

// Solo perfiles reales. Los dos placeholders que venían de la plantilla se
// quitaron: el espacio queda libre hasta tener los datos del resto del equipo.
const equipo = [
  { name: 'Johnny Ferrante', role: 'CEO', initials: 'JF' },
]

const stats = [
  { num: '5', label: 'Años activos' },
  { num: '+100', label: 'Empresas' },
  { num: '6', label: 'Equipo' },
  { num: '3', label: 'Países' },
]

export const NosotrosPage = () => {
  return (
    <>
      <PageMeta
        title='Nosotros | Quimera Group'
        description='El equipo y la metodología detrás de Quimera Group. Cómo trabajamos, en qué creemos, y por qué desde Bolivia para todo LATAM.'
        path='/nosotros'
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
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>El equipo · Bolivia</span>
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
                Detrás de cada
              </motion.span>
              <motion.span
                className='flex items-center gap-3 md:gap-4 flex-wrap'
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className='inline-flex items-center justify-center w-[0.85em] h-[0.85em] rounded-full bg-[#83C400] shrink-0'>
                  <Sparkles className='w-[0.45em] h-[0.45em] text-black' strokeWidth={2.5} aria-hidden='true' />
                </span>
                <span>marca que</span>
                <span className='bg-[#83C400] text-black px-2 md:px-4 rounded-sm'>escala.</span>
              </motion.span>
            </h1>

            <motion.div
              className='lg:w-72 xl:w-80 shrink-0 flex flex-col items-start gap-6 lg:pt-4'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              <p className='text-white/60 text-sm md:text-base leading-relaxed'>
                Somos un equipo de marketers, diseñadores y devs obsesionados con que tu negocio funcione mejor.
              </p>
              <CtaButton href='#contacto'>Hablá con el equipo</CtaButton>
            </motion.div>
          </div>

          {/* Foto full-bleed que cierra el hero, fundida con el fondo */}
          <motion.div
            className='relative z-10 shrink-0 h-[38vh] md:h-[48vh] w-full overflow-hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            {/* Sin lazy: es la imagen más grande del viewport inicial (LCP) */}
            <motion.img
              src={asset('src/assets/equipo2.webp')}
              alt='Equipo de trabajo juntando las manos en señal de acuerdo'
              fetchPriority='high'
              className='w-full h-full object-cover object-center'
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
            <div className='absolute inset-0 bg-linear-to-b from-[#050505] via-transparent to-[#050505]'></div>
          </motion.div>
        </section>

        {/* ========== EL EQUIPO ========== */}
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
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>El equipo</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}>
              Las personas detrás<br />del <span className='text-[#83C400]'>sistema</span>.
            </h2>
            <p className='text-white/60 text-base max-w-xl leading-relaxed'>
              Marketers, diseñadores, devs y estrategas que se obsesionan con cada detalle hasta que el resultado se mide en clientes y ventas.
            </p>
          </motion.div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {equipo.map((p, i) => (
              <motion.div
                key={i}
                className='group relative aspect-4/5 rounded-2xl border border-white/10 bg-white/2 overflow-hidden flex flex-col justify-end p-8 hover:border-[#83C400]/40 transition-colors cursor-pointer'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                {/* Avatar placeholder con iniciales */}
                <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] w-32 h-32 rounded-full bg-linear-to-br from-[#83C400]/20 to-[#83C400]/5 border border-[#83C400]/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-500'>
                  <span className='text-white title text-4xl tracking-wider'>{p.initials}</span>
                </div>

                {/* Info bottom */}
                <div className='relative flex flex-col gap-1 z-10'>
                  <h3 className='text-white text-xl title uppercase leading-tight'>{p.name}</h3>
                  <span className='text-white/50 text-sm'>{p.role}</span>
                </div>

                {/* Hover indicator */}
                <ArrowUpRight className='absolute top-6 right-6 w-5 h-5 text-[#83C400] opacity-0 group-hover:opacity-100 transition-opacity' strokeWidth={2} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* ========== MANIFESTO ========== */}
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
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>En qué creemos</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
              Cuatro principios.<br />Cero compromisos.
            </h2>
          </motion.div>

          <div className='flex flex-col'>
            {principios.map((p, i) => (
              <motion.div
                key={i}
                className='group border-t border-white/10 last:border-b py-10 md:py-14 grid grid-cols-1 lg:grid-cols-[auto_1fr_2fr] gap-6 lg:gap-16 items-start hover:bg-white/2 transition-colors'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <span className='text-[#83C400] text-sm title tracking-widest'>[{p.num}]</span>
                <h3 className='text-white title uppercase leading-none' style={{ fontSize: 'clamp(2rem, 4.5vw, 4.5rem)' }}>
                  {p.title}
                </h3>
                <p className='text-white/60 text-base leading-relaxed max-w-md'>
                  {p.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ========== TRAYECTORIA / NÚMEROS ========== */}
        <section className='w-full px-6 md:px-12 lg:px-16 pt-24 md:pt-40 pb-24 md:pb-44'>
          <motion.div
            className='flex flex-col gap-6 mb-20 md:mb-32 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-xs tracking-[0.3em] uppercase'>Trayectoria</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.85]' style={{ fontSize: 'clamp(3rem, 7vw, 8rem)' }}>
              Cinco años<br />construyendo.
            </h2>
          </motion.div>

          <div className='grid grid-cols-2 lg:grid-cols-4 border-t border-white/10'>
            {stats.map((s, i) => (
              <motion.div
                key={i}
                className='pt-10 md:pt-12 pb-2 px-4 md:px-8 first:pl-0 flex flex-col gap-6 md:gap-10 border-l border-white/10 first:border-l-0'
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <span className='text-white/30 text-[11px] tracking-[0.3em]'>0{i + 1}</span>
                <h3 className='text-white title leading-[0.85] tabular-nums' style={{ fontSize: 'clamp(4rem, 11vw, 13rem)' }}>
                  <CountUp value={s.num} delay={i * 0.1} />
                </h3>
                <p className='text-white/50 text-xs uppercase tracking-[0.25em] mt-auto'>{s.label}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ========== CTA FINAL ========== */}
        <section id='contacto' className='w-full px-4 md:px-8 pb-8'>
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
            <div className='absolute inset-0 bg-black/55'></div>

            {/* Texto + CTA — apilados en mobile, esquinas opuestas en desktop */}
            <div className='absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 md:p-14 md:flex-row md:items-end md:justify-between'>
              <div>
                <span className='text-white/60 text-xs uppercase tracking-[0.25em]'>Contacta con nosotros</span>
                <h2 className='text-white title uppercase leading-[0.9] mt-3' style={{ fontSize: 'clamp(3rem, 7vw, 8rem)' }}>
                  Hablemos<br />de tu sistema
                </h2>
              </div>

              <CtaButton href='mailto:hola@groupquimera.com' arrow='upright' className='w-fit shrink-0'>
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
