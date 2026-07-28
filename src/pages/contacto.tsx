import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { QualificationWizard } from "../components/QualificationWizard"
import { ProcessTimeline } from "../components/ProcessTimeline"
import { motion } from "motion/react"
import { Mail, MessageCircle, MapPin, CalendarCheck, ClipboardCheck, Clock } from "lucide-react"
import { asset } from "../utils/asset"
import { useSiteConfig, waLink } from "../lib/siteConfig"

const pasos = [
  { num: '01', title: 'Te respondemos', desc: 'En menos de 24 horas hábiles, sin importar el canal.', icon: MessageCircle },
  { num: '02', title: 'Agendamos llamada', desc: '15 minutos para entender tu negocio y qué necesitás.', icon: CalendarCheck },
  { num: '03', title: 'Recibís un plan', desc: 'Plan estratégico claro con alcance, tiempos y precio.', icon: ClipboardCheck },
]

export const ContactoPage = () => {
  const config = useSiteConfig()
  const canales = [
    {
      icon: MapPin,
      label: 'Ubicación',
      value: config.location,
      href: undefined,
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: `+${config.whatsapp}`,
      href: waLink(config.whatsapp),
    },
    {
      icon: Mail,
      label: 'Email',
      value: config.email,
      href: `mailto:${config.email}`,
    },
  ]

  return (
    <>
      <PageMeta
        title='Contacto | Quimera Group'
        description='Hablemos del próximo paso. Agendá una llamada de 15 minutos, escribinos por WhatsApp o email. Respondemos en menos de 24hs.'
        path='/contacto'
      />
      <Navbar />
      <div className='bg-[#050505] text-white grain relative overflow-clip'>

        {/* Glows ambientales verdes */}
        <div className='absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[28%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>
        <div className='absolute top-[50%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[72%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[90%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[170px] pointer-events-none'></div>

        {/* ========== CONTACTO — datos a la izquierda, formulario a la derecha ========== */}
        <section className='relative px-6 md:px-12 lg:px-16 pt-36 md:pt-44 pb-16 md:pb-24'>
          <div className='absolute top-0 -right-32 w-[40vw] h-[40vw] bg-[#83C400]/15 rounded-full blur-[180px] pointer-events-none'></div>

          <div className='relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-start'>

            {/* Izquierda: badge + título + datos de contacto */}
            <motion.div
              className='flex flex-col'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              <div className='inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 py-2'>
                <span className='w-1.5 h-1.5 rounded-full bg-[#83C400] animate-pulse'></span>
                <span className='text-white/60 text-[10px] tracking-[0.25em] uppercase'>Contacto</span>
              </div>

              <h1
                className='title uppercase leading-[0.85] text-white mt-8'
                style={{ fontSize: 'clamp(2.5rem, 5.5vw, 5.5rem)' }}
              >
                Hablemos<br />
                {/* Resaltado que se rellena al cargar, igual que el del home */}
                {/* leading propio: con el 0.85 del h1 la caja pisaba la línea de arriba */}
                <motion.span
                  className='leading-[1.15] px-1 md:px-2 rounded-sm [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                  style={{
                    backgroundImage: 'linear-gradient(#83C400, #83C400)',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: '100% 0',
                  }}
                  initial={{ backgroundSize: '0% 100%', color: '#ffffff' }}
                  animate={{ backgroundSize: '100% 100%', color: '#000000' }}
                  transition={{
                    duration: 0.9,
                    ease: [0.65, 0, 0.35, 1],
                    delay: 0.7,
                    color: { duration: 0.35, delay: 1.2 },
                  }}
                >
                  del próximo paso.
                </motion.span>
              </h1>

              <p className='text-white/60 text-base leading-relaxed mt-6 max-w-md'>
                Contanos qué necesitás y te respondemos en menos de 24 horas hábiles.
              </p>

              <div className='flex items-center gap-2 text-white/40 text-[11px] tracking-[0.25em] uppercase mt-5'>
                <Clock className='w-3 h-3' aria-hidden='true' />
                <span>Lun a Vie · 9 a 19hs (Hora Bolivia)</span>
              </div>

              {/* Canales directos */}
              <div className='flex flex-col gap-6 mt-12 md:mt-16'>
                {canales.map((c, i) => {
                  const Icon = c.icon
                  const inner = (
                    <>
                      <span className='w-11 h-11 shrink-0 rounded-full border border-[#83C400]/30 bg-[#83C400]/5 flex items-center justify-center'>
                        <Icon className='w-5 h-5 text-[#83C400]' strokeWidth={1.5} aria-hidden='true' />
                      </span>
                      <span className='flex flex-col'>
                        <span className='text-white/40 text-[11px] tracking-[0.25em] uppercase'>{c.label}</span>
                        <span className='text-white text-sm md:text-base mt-1 group-hover:text-[#83C400] transition-colors'>
                          {c.value}
                        </span>
                      </span>
                    </>
                  )
                  return c.href ? (
                    <a
                      key={i}
                      href={c.href}
                      target={c.href.startsWith('http') ? '_blank' : undefined}
                      rel='noopener noreferrer'
                      className='group flex items-center gap-4 w-fit'
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={i} className='flex items-center gap-4'>{inner}</div>
                  )
                })}
              </div>
            </motion.div>

            {/* Derecha: wizard de calificación */}
            <motion.div
              className='rounded-3xl border border-white/10 bg-white/2 p-6 md:p-10'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <QualificationWizard />
            </motion.div>
          </div>
        </section>

        {/* ========== IMAGEN FULL-BLEED ========== */}
        <motion.div
          className='relative w-full h-[46vh] md:h-[64vh] overflow-hidden'
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9 }}
        >
          <img
            src={asset('src/assets/fot1.webp')}
            alt='Sesión de trabajo con clientes'
            loading='lazy'
            className='w-full h-full object-cover'
          />
          <div className='absolute inset-0 bg-linear-to-b from-[#050505] via-transparent to-[#050505]'></div>
        </motion.div>

        {/* ========== QUÉ PASA DESPUÉS ========== */}
        <div className='border-t border-white/10'>
          <ProcessTimeline
            eyebrow='Qué pasa después'
            title={<>Tres pasos<br />hasta tu plan<span className='text-[#83C400]'>.</span></>}
            description='Del primer mensaje al plan sobre la mesa, sin vueltas ni compromisos.'
            steps={pasos}
          />
        </div>

        <FooterHome />
      </div>
    </>
  )
}
