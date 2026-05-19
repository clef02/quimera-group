import { useState, useLayoutEffect, useRef } from "react"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { motion } from "motion/react"
import { ArrowUpRight, Mail, MessageCircle, Calendar, Clock, Check } from "lucide-react"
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
    cta: '+591 700 00 000',
    href: 'https://wa.me/59170000000',
    accent: false,
  },
  {
    icon: Mail,
    label: 'Email',
    desc: 'Para casos largos o que necesitan archivos adjuntos.',
    cta: 'hola@quimera.com',
    href: 'mailto:hola@quimera.com',
    accent: false,
  },
]

const pasos = [
  { num: '01', title: 'Te respondemos', desc: 'En menos de 24 horas hábiles, sin importar el canal.' },
  { num: '02', title: 'Agendamos llamada', desc: '15 minutos para entender tu negocio y qué necesitás.' },
  { num: '03', title: 'Recibís un plan', desc: 'Plan estratégico claro con alcance, tiempos y precio.' },
]

export const ContactoPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    need: 'Web',
    message: '',
  })
  const [sent, setSent] = useState(false)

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Simula envío. En producción acá iría el fetch al backend o servicio.
    const subject = encodeURIComponent(`Nuevo contacto desde la web — ${form.need}`)
    const body = encodeURIComponent(
      `Nombre: ${form.name}\nEmail: ${form.email}\nEmpresa: ${form.company}\nNecesita: ${form.need}\n\nMensaje:\n${form.message}`
    )
    window.location.href = `mailto:hola@quimera.com?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <>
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
                <span>Lun a Vie · 9 a 19hs (BOT)</span>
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
                  <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>O contanos tu caso</span>
                </div>
                <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}>
                  Envianos un mensaje<span className='text-[#83C400]'>.</span>
                </h2>
                <p className='text-white/60 text-base leading-relaxed'>
                  Si preferís contarnos los detalles antes de la llamada, completá el formulario y armamos un diagnóstico inicial.
                </p>
              </div>

              {/* Formulario */}
              <form
                onSubmit={handleSubmit}
                className='grid grid-cols-1 md:grid-cols-2 gap-6'
              >
            <FormField
              label='Nombre completo'
              type='text'
              required
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder='Mateo Vargas'
            />
            <FormField
              label='Email'
              type='email'
              required
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder='vos@empresa.com'
            />
            <FormField
              label='Empresa (opcional)'
              type='text'
              value={form.company}
              onChange={(v) => setForm({ ...form, company: v })}
              placeholder='Tu marca'
            />
            <div className='flex flex-col gap-2'>
              <label className='text-white/50 text-[11px] tracking-[0.25em] uppercase'>¿Qué necesitás?</label>
              <select
                value={form.need}
                onChange={(e) => setForm({ ...form, need: e.target.value })}
                className='bg-white/2 border border-white/10 focus:border-[#83C400]/60 focus:outline-none rounded-xl px-4 py-3 text-white text-sm transition-colors'
              >
                <option value='Web'>Web</option>
                <option value='Anuncios'>Anuncios</option>
                <option value='Contenido'>Contenido</option>
                <option value='Automatización con IA'>Automatización con IA</option>
                <option value='Branding'>Branding</option>
                <option value='Todo'>Sistema completo</option>
              </select>
            </div>

            <div className='md:col-span-2 flex flex-col gap-2'>
              <label className='text-white/50 text-[11px] tracking-[0.25em] uppercase'>Contanos brevemente</label>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder='¿Cuál es tu negocio? ¿Qué problema querés resolver? ¿Cuándo necesitás empezar?'
                className='bg-white/2 border border-white/10 focus:border-[#83C400]/60 focus:outline-none rounded-xl px-4 py-3 text-white text-sm leading-relaxed transition-colors resize-none placeholder:text-white/20'
              />
            </div>

            <div className='md:col-span-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mt-4'>
              <span className='text-white/40 text-[11px] tracking-[0.25em] uppercase'>
                Te respondemos en 24hs
              </span>
              <button
                type='submit'
                className='group inline-flex items-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-4 pl-6 pr-2 rounded-full transition-colors text-sm'
              >
                <span>{sent ? 'Mensaje enviado' : 'Enviar mensaje'}</span>
                <span className='w-9 h-9 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
                  {sent ? (
                    <Check className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors' strokeWidth={2.5} />
                  ) : (
                    <ArrowUpRight className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors' strokeWidth={2.5} />
                  )}
                </span>
              </button>
            </div>
              </form>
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

interface FieldProps {
  label: string
  type: string
  required?: boolean
  value: string
  onChange: (v: string) => void
  placeholder: string
}

const FormField = ({ label, type, required, value, onChange, placeholder }: FieldProps) => (
  <div className='flex flex-col gap-2'>
    <label className='text-white/50 text-[11px] tracking-[0.25em] uppercase'>
      {label}
    </label>
    <input
      type={type}
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className='bg-white/2 border border-white/10 focus:border-[#83C400]/60 focus:outline-none rounded-xl px-4 py-3 text-white text-sm transition-colors placeholder:text-white/20'
    />
  </div>
)
