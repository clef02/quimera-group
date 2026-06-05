import { useLayoutEffect, useRef } from "react"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { QualificationWizard } from "../components/QualificationWizard"
import { motion } from "motion/react"
import { ArrowUpRight, Mail, MessageCircle, Calendar, Clock } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import quimeraizImg from "../assets/quimeraiz.png"

gsap.registerPlugin(ScrollTrigger)

const methods = [
  {
    icon: Calendar,
    label: 'Agendá una llamada',
    desc: '15 minutos. Sin compromiso. Te enviamos un plan claro.',
    cta: 'Reservar horario',
    href: 'https://calendly.com',
    accent: true,
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    desc: 'Respuesta inmediata. La forma más rápida de empezar.',
    cta: '+591 773 148 90',
    href: 'https://wa.me/59177314890',
    accent: false,
  },
  {
    icon: Mail,
    label: 'Email',
    desc: 'Para casos largos o que necesitan archivos adjuntos.',
    cta: 'gerencia@groupquimera.com',
    href: 'mailto:gerencia@groupquimera.com',
    accent: false,
  },
]

const pasos = [
  { num: '01', title: 'Te respondemos', desc: 'En menos de 24 horas hábiles, sin importar el canal.' },
  { num: '02', title: 'Agendamos llamada', desc: '15 minutos para entender tu negocio y qué necesitás.' },
  { num: '03', title: 'Recibís un plan', desc: 'Plan estratégico claro con alcance, tiempos y precio.' },
]

export const ContactoPage = () => {
  const quimeraRef = useRef<HTMLImageElement>(null)
  const methodsRef = useRef<HTMLDivElement>(null)
  const stepsLineRef = useRef<HTMLDivElement>(null)
  const stepsContainerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Parallax de la Quimera image
      if (quimeraRef.current) {
        gsap.to(quimeraRef.current, {
          yPercent: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: quimeraRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        })
      }

      // 2. Cards de métodos con entrada escalonada + rotación
      if (methodsRef.current) {
        const cards = methodsRef.current.querySelectorAll('a')
        gsap.fromTo(
          cards,
          { opacity: 0, y: 100, rotate: -3, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            rotate: 0,
            scale: 1,
            duration: 1,
            stagger: 0.18,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: methodsRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        )
      }

      // 3. Línea vertical verde scroll-driven en "Qué pasa después" (timeline)
      if (stepsLineRef.current && stepsContainerRef.current) {
        gsap.fromTo(
          stepsLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: stepsContainerRef.current,
              start: 'top 75%',
              end: 'bottom 60%',
              scrub: 1,
            },
          }
        )
      }
    })

    ScrollTrigger.refresh()

    return () => {
      ctx.revert()
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [])

  return (
    <>
      <PageMeta
        title='Contacto | Quimera Group'
        description='Hablemos del próximo paso. Agendá una llamada de 15 minutos, escribinos por WhatsApp o email. Respondemos en menos de 24hs.'
        path='/contacto'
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
        <section className='relative min-h-screen px-6 md:px-12 lg:px-16 pt-32 md:pt-40 pb-16 overflow-hidden flex flex-col'>
          <div className='absolute top-0 -right-32 w-[40vw] h-[40vw] bg-[#83C400]/15 rounded-full blur-[180px] pointer-events-none'></div>

          {/* Eyebrow arriba */}
          <motion.div
            className='relative z-10 flex items-center gap-3'
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
            <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Contacto · Bolivia</span>
          </motion.div>

          {/* Spacer flexible — empuja el contenido abajo */}
          <div className='flex-1'></div>

          {/* Bottom-left: título + subtítulo + clock */}
          <motion.div
            className='relative z-10 flex flex-col gap-8 max-w-5xl'
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <h1
              className='title uppercase leading-[0.85] text-white'
              style={{ fontSize: 'clamp(2.25rem, 6.5vw, 7.5rem)' }}
            >
              Hablemos<br />
              <span className='text-[#83C400]'>del próximo paso</span>.
            </h1>

            <div className='flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mt-2'>
              <p className='text-white/70 text-base max-w-md leading-relaxed'>
                Tenés tres formas de empezar. Elegí la que más te convenga. Respondemos en menos de 24hs.
              </p>
              <div className='flex items-center gap-2 text-white/40 text-[11px] tracking-[0.3em] uppercase'>
                <Clock className='w-3 h-3' />
                <span>Lun a Vie · 9 a 19hs (Hora Bolivia)</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ========== 3 MÉTODOS DE CONTACTO ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-20 md:py-24'>
          <div ref={methodsRef} className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
            {methods.map((m, i) => {
              const Icon = m.icon
              return (
                <a
                  key={i}
                  href={m.href}
                  target={m.href.startsWith('http') ? '_blank' : undefined}
                  rel='noopener noreferrer'
                  className={`group relative rounded-2xl border p-8 md:p-10 flex flex-col gap-8 transition-colors ${
                    m.accent
                      ? 'bg-[#83C400] border-[#83C400] text-black hover:bg-white hover:border-white'
                      : 'border-white/10 bg-white/2 hover:border-[#83C400]/40'
                  }`}
                >
                  <div className='flex items-center justify-between'>
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                      m.accent
                        ? 'bg-black/10 border border-black/20'
                        : 'bg-[#83C400]/10 border border-[#83C400]/30'
                    }`}>
                      <Icon
                        className={`w-6 h-6 ${m.accent ? 'text-black' : 'text-[#83C400]'}`}
                        strokeWidth={1.5}
                      />
                    </div>
                    <ArrowUpRight
                      className={`w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 ${
                        m.accent ? 'text-black' : 'text-white/40 group-hover:text-[#83C400]'
                      }`}
                      strokeWidth={2}
                    />
                  </div>

                  <div className='flex flex-col gap-3'>
                    <h3 className={`title text-2xl uppercase leading-tight ${m.accent ? 'text-black' : 'text-white'}`}>
                      {m.label}
                    </h3>
                    <p className={`text-sm leading-relaxed ${m.accent ? 'text-black/70' : 'text-white/60'}`}>
                      {m.desc}
                    </p>
                  </div>

                  <span className={`text-base font-semibold mt-auto ${m.accent ? 'text-black' : 'text-white'}`}>
                    {m.cta}
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        {/* ========== FORMULARIO ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-32'>
          <div className='grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-12 lg:gap-16 items-center'>
            {/* Columna izquierda: título + descripción + formulario */}
            <motion.div
              className='flex flex-col gap-10 w-full max-w-xl mx-auto'
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6 }}
            >
              {/* Header del form */}
              <div className='flex flex-col gap-6'>
                <div className='flex items-center gap-3'>
                  <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
                  <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Aplicá a una llamada</span>
                </div>
                <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}>
                  Conozcamos tu negocio<span className='text-[#83C400]'>.</span>
                </h2>
                <p className='text-white/60 text-base leading-relaxed'>
                  Te hacemos unas preguntas rápidas para preparar un diagnóstico real antes de la llamada. Toma menos de 2 minutos.
                </p>
              </div>

              {/* Wizard de calificación */}
              <QualificationWizard />
            </motion.div>

            {/* Imagen Quimera al lado del form - completa, sin recortar */}
            <motion.div
              className='hidden lg:flex justify-center items-center sticky top-32'
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <img
                ref={quimeraRef}
                src={quimeraizImg}
                alt='Quimera'
                className='w-full h-auto max-h-[95vh] scale-110 object-contain drop-shadow-[0_0_100px_rgba(131,196,0,0.25)]'
              />
            </motion.div>
          </div>
        </section>

        {/* ========== QUÉ PASA DESPUÉS ========== */}
        <section className='px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-white/10'>
          <motion.div
            className='flex flex-col gap-8 mb-20 max-w-4xl'
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Qué pasa después</span>
            </div>
            <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}>
              Tres pasos hasta tu plan.
            </h2>
          </motion.div>

          <div ref={stepsContainerRef} className='relative max-w-5xl'>
            {/* Línea vertical de fondo */}
            <div className='absolute left-5 top-5 bottom-5 w-px bg-white/10'></div>

            {/* Línea vertical verde scroll-driven */}
            <div
              ref={stepsLineRef}
              className='absolute left-5 top-5 bottom-5 w-px bg-[#83C400] origin-top'
            ></div>

            <div className='flex flex-col gap-16 md:gap-24'>
              {pasos.map((p, i) => (
                <motion.div
                  key={i}
                  className='flex gap-6 md:gap-12 items-start relative'
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Dot — overlapa la línea vertical */}
                  <div className='shrink-0 relative z-10 mt-2'>
                    <div className='w-10 h-10 rounded-full bg-[#83C400] flex items-center justify-center shadow-xl shadow-[#83C400]/50'>
                      <div className='w-3 h-3 rounded-full bg-[#050505]'></div>
                    </div>
                  </div>

                  {/* Contenido a la derecha */}
                  <div className='flex flex-col gap-4 flex-1 pt-1'>
                    <span className='text-[#83C400] title text-3xl tracking-[0.3em]'>{p.num}</span>
                    <h3
                      className='text-white title uppercase leading-none'
                      style={{ fontSize: 'clamp(1.75rem, 3vw, 3rem)' }}
                    >
                      {p.title}
                    </h3>
                    <p className='text-white/70 text-base leading-relaxed max-w-xl'>{p.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <FooterHome />
      </div>
    </>
  )
}
