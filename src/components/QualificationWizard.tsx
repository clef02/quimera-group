import { useState, useMemo, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUpRight, ArrowLeft, Check, MessageCircle } from 'lucide-react'
import { SchedulePicker } from './SchedulePicker'

/**
 * Wizard de calificación de leads (estilo Typeform).
 * Una pregunta a la vez, con campos condicionales y descalificación:
 * - Si el visitante no se compromete o elige inversión "Semilla", el flujo
 *   no permite agendar y lo redirige a WhatsApp.
 * - El resto elige día y hora y se envía al backend (POST /bookings), que
 *   agenda la llamada en Google Calendar y confirma por email vía Resend.
 */

const WHATSAPP = '59177314890'

/**
 * URL del backend NestJS. En dev usa localhost; en producción se setea
 * VITE_BACKEND_URL al dominio del VPS. Es la misma variable que usa el bot de voz.
 */
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ??
  'http://localhost:3001') as string

interface Option {
  value: string
  label: string
  desc?: string
  dot?: string
  /** Elegir esta opción descalifica la aplicación (redirige a WhatsApp). */
  disqualify?: boolean
  /** Aviso que se muestra al seleccionar la opción. */
  note?: string
}

type FieldKey =
  | 'name' | 'email' | 'phone'
  | 'source' | 'igHandle' | 'tiktokHandle'
  | 'business' | 'timing' | 'revenue'
  | 'motivation' | 'commitment' | 'investment'
  | 'slotStart'

type FormState = Record<FieldKey, string>

const EMPTY: FormState = {
  name: '', email: '', phone: '',
  source: '', igHandle: '', tiktokHandle: '',
  business: '', timing: '', revenue: '',
  motivation: '', commitment: '', investment: '',
  slotStart: '',
}

/** Un lead queda descalificado si no se compromete o elige inversión Semilla. */
const isDisqualified = (f: FormState) =>
  f.commitment === 'No, no estoy comprometido' ||
  f.investment === 'Inversión Semilla ($500 - $1.000 USD)'

interface Step {
  id: string
  kind: 'contact' | 'radio' | 'text' | 'textarea' | 'schedule' | 'review'
  eyebrow: string
  question: string
  help?: string
  field?: FieldKey
  options?: Option[]
  placeholder?: string
  optional?: boolean
  /** Si devuelve false, el paso se omite (campo condicional). */
  show?: (f: FormState) => boolean
}

const STEPS: Step[] = [
  {
    id: 'contact',
    kind: 'contact',
    eyebrow: 'Tus datos',
    question: '¿Cómo te contactamos?',
    help: 'Con esto coordinamos la llamada y te enviamos el plan.',
  },
  {
    id: 'source',
    kind: 'radio',
    eyebrow: 'Cómo nos conociste',
    question: '¿Cómo nos conociste?',
    field: 'source',
    options: [
      { value: 'Instagram', label: 'Instagram' },
      { value: 'YouTube', label: 'YouTube' },
      { value: 'TikTok', label: 'TikTok' },
      { value: 'Spotify', label: 'Spotify' },
      { value: 'Por un conocido', label: 'Por un conocido' },
    ],
  },
  {
    id: 'igHandle',
    kind: 'text',
    eyebrow: 'Cómo nos conociste',
    question: '¿Cuál es tu @ en Instagram?',
    field: 'igHandle',
    placeholder: '@tunegocio',
    show: (f) => f.source === 'Instagram',
  },
  {
    id: 'tiktokHandle',
    kind: 'text',
    eyebrow: 'Cómo nos conociste',
    question: '¿Cuál es tu @ en TikTok?',
    field: 'tiktokHandle',
    placeholder: '@tunegocio',
    show: (f) => f.source === 'TikTok',
  },
  {
    id: 'business',
    kind: 'textarea',
    eyebrow: 'Tu negocio',
    question: 'Describí tu negocio como si se lo contaras a un niño de 5 años.',
    help: 'En 1 o 2 oraciones: a quién ayudás y qué vendés.',
    field: 'business',
    placeholder: 'Ayudo a... vendiéndoles...',
  },
  {
    id: 'timing',
    kind: 'radio',
    eyebrow: 'Tu negocio',
    question: 'Si nuestra propuesta encaja con tus objetivos, ¿qué situación te identifica mejor?',
    field: 'timing',
    options: [
      { value: 'Listo para empezar ya', label: 'Estoy listo y quiero iniciar YA mismo' },
      { value: 'Analizándolo para los próximos meses', label: 'Lo estoy analizando para los próximos meses' },
      { value: 'Analizándolo para un futuro sin definir', label: 'Lo analizo para un futuro sin definir aún' },
    ],
  },
  {
    id: 'revenue',
    kind: 'radio',
    eyebrow: 'Tu negocio',
    question: '¿Cuál de los siguientes rangos representa mejor tus ingresos mensuales?',
    field: 'revenue',
    options: [
      { value: 'Menos de $1.000 USD', label: 'Menos de $1.000 USD', dot: '#3b82f6' },
      { value: '$1.000 a $3.000 USD', label: '$1.000 a $3.000 USD', dot: '#f97316' },
      { value: '$3.000 a $7.000 USD', label: '$3.000 a $7.000 USD', dot: '#eab308' },
      { value: 'Más de $7.000 USD', label: 'Más de $7.000 USD', dot: '#22c55e' },
    ],
  },
  {
    id: 'motivation',
    kind: 'textarea',
    eyebrow: 'La llamada',
    question: 'Contanos brevemente qué te motivó a agendar esta llamada.',
    help: '¿Qué esperás resolver con nosotros?',
    field: 'motivation',
    placeholder: 'Quiero...',
  },
  {
    id: 'commitment',
    kind: 'radio',
    eyebrow: 'La llamada',
    question: 'El tiempo uno a uno que brindamos es importante. ¿Te comprometés a asistir a la llamada?',
    field: 'commitment',
    options: [
      { value: 'Sí, me comprometo a asistir', label: 'Sí, me comprometo a asistir', dot: '#22c55e' },
      {
        value: 'No, no estoy comprometido',
        label: 'No, no estoy comprometido',
        dot: '#ef4444',
        disqualify: true,
        note: 'Si no podés comprometerte, por ahora no es momento de agendar. Escribinos por WhatsApp y vemos otra forma de ayudarte.',
      },
    ],
  },
  {
    id: 'investment',
    kind: 'radio',
    eyebrow: 'Inversión',
    question: '¿Qué capital estarías dispuesto a invertir si supieras que podemos ayudarte a conseguir más clientes con un sistema probado en más de 300 negocios?',
    field: 'investment',
    options: [
      {
        value: 'Inversión VIP ($10.000 - $15.000 USD)',
        label: 'Inversión VIP',
        desc: '$10.000 – $15.000 USD',
        dot: '#38bdf8',
      },
      {
        value: 'Inversión Premium ($2.000 - $3.500 USD)',
        label: 'Inversión Premium',
        desc: '$2.000 – $3.500 USD · Busco el acompañamiento completo, sesiones en vivo y la metodología validada.',
        dot: '#22c55e',
      },
      {
        value: 'Inversión Inicial ($1.000 - $2.000 USD)',
        label: 'Inversión Inicial',
        desc: '$1.000 – $2.000 USD · Puedo hacer un pago inicial y busco facilidades para el resto.',
        dot: '#eab308',
      },
      {
        value: 'Inversión Semilla ($500 - $1.000 USD)',
        label: 'Inversión Semilla',
        desc: '$500 – $1.000 USD · Solo puedo invertir en formación asincrónica, recursos y descargables.',
        dot: '#ef4444',
        disqualify: true,
        note: 'Para este rango trabajamos con recursos y formación a tu ritmo. Escribinos por WhatsApp y te pasamos las opciones.',
      },
    ],
  },
  {
    id: 'schedule',
    kind: 'schedule',
    eyebrow: 'Agendá tu llamada',
    question: 'Elegí el día y la hora de tu llamada.',
    help: 'Llamada de 15 minutos, en hora de Bolivia.',
    field: 'slotStart',
    show: (f) => !isDisqualified(f),
  },
  {
    id: 'review',
    kind: 'review',
    eyebrow: 'Revisá y confirmá',
    question: 'Revisá tus datos antes de confirmar.',
  },
]

const inputClass =
  'bg-white/2 border border-white/10 focus:border-[#83C400]/60 focus:outline-none rounded-xl px-4 py-3 text-white text-sm transition-colors placeholder:text-white/20'

const variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -28 }),
}

/** Formatea un slotStart ISO a algo legible en hora de Bolivia. */
const formatSlot = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat('es-BO', {
        timeZone: 'America/La_Paz',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date(iso))
    : ''

export const QualificationWizard = () => {
  const [form, setForm] = useState<FormState>(EMPTY)
  const [stepIndex, setStepIndex] = useState(0)
  const [error, setError] = useState('')
  const [direction, setDirection] = useState(1)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // Honeypot anti-spam: invisible para humanos, los bots lo completan.
  const [trap, setTrap] = useState('')

  // Pasos visibles según las respuestas (omite campos condicionales).
  const visibleSteps = useMemo(
    () => STEPS.filter((s) => !s.show || s.show(form)),
    [form]
  )
  const total = visibleSteps.length

  // Clampea por si un campo condicional desaparece y deja el índice fuera de rango.
  const safeIndex = Math.min(stepIndex, total - 1)
  const step = visibleSteps[safeIndex]
  const isLast = safeIndex >= total - 1

  const disqualified = isDisqualified(form)

  const set = (field: FieldKey, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    setError('')
  }

  const validate = (): string => {
    switch (step.kind) {
      case 'contact':
        if (form.name.trim().length < 2) return 'Ingresá tu nombre completo.'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Ingresá un email válido.'
        if (form.phone.replace(/\D/g, '').length < 7) return 'Ingresá un teléfono válido.'
        return ''
      case 'radio':
        return form[step.field!] ? '' : 'Elegí una opción para continuar.'
      case 'text':
        return step.optional || form[step.field!].trim() ? '' : 'Completá este campo.'
      case 'textarea':
        return form[step.field!].trim().length >= 10
          ? ''
          : 'Contanos un poco más (mínimo 10 caracteres).'
      case 'schedule':
        return form.slotStart ? '' : 'Elegí un día y un horario para continuar.'
      default:
        return ''
    }
  }

  const next = () => {
    const err = validate()
    if (err) {
      setError(err)
      return
    }
    setError('')
    if (!isLast) {
      setDirection(1)
      setStepIndex((i) => i + 1)
    }
  }

  const back = () => {
    setError('')
    setDirection(-1)
    setStepIndex((i) => Math.max(0, i - 1))
  }

  const handlePrimary = (e: FormEvent) => {
    e.preventDefault()
    if (isLast && !disqualified) submit()
    else if (!isLast) next()
  }

  const submit = async () => {
    // Si el honeypot tiene contenido es un bot: fingimos éxito sin enviar.
    if (trap) {
      setSent(true)
      return
    }

    setSubmitting(true)
    setSubmitError('')

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)

    try {
      const res = await fetch(`${BACKEND_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          slotStart: form.slotStart,
          name: form.name,
          email: form.email,
          phone: form.phone,
          source: form.source,
          igHandle: form.igHandle || undefined,
          tiktokHandle: form.tiktokHandle || undefined,
          business: form.business,
          timing: form.timing,
          revenue: form.revenue,
          motivation: form.motivation,
          commitment: form.commitment,
          investment: form.investment,
          pageUrl: window.location.href,
        }),
      })
      if (res.ok) {
        setSent(true)
      } else if (res.status === 409) {
        setSubmitError(
          'Ese horario se ocupó recién. Volvé atrás y elegí otro, por favor.'
        )
      } else {
        setSubmitError(
          'No se pudo agendar la llamada. Escribinos por WhatsApp y te ayudamos en el momento.'
        )
      }
    } catch {
      setSubmitError(
        'No se pudo agendar. Escribinos por WhatsApp y coordinamos la llamada por ahí.'
      )
    } finally {
      clearTimeout(timeoutId)
      setSubmitting(false)
    }
  }

  const whatsappHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Hola, completé el formulario en la web${form.name ? `, soy ${form.name}` : ''}. Me gustaría ver qué opciones tienen para mí.`
  )}`

  // ===== Pantalla de éxito =====
  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className='rounded-2xl border border-[#83C400]/30 bg-[#83C400]/5 p-8 md:p-10 flex flex-col gap-5'
      >
        <div className='w-14 h-14 rounded-full bg-[#83C400] flex items-center justify-center'>
          <Check className='w-7 h-7 text-black' strokeWidth={2.5} />
        </div>
        <h3 className='title text-2xl uppercase text-white leading-tight'>
          ¡Llamada agendada!
        </h3>
        <p className='text-white/60 text-sm leading-relaxed'>
          Te esperamos el{' '}
          <span className='text-white first-letter:uppercase'>
            {formatSlot(form.slotStart)}
          </span>{' '}
          (hora de Bolivia). Te enviamos la confirmación por email con el archivo
          para sumarla a tu calendario.
        </p>
        <a
          href={whatsappHref}
          target='_blank'
          rel='noopener noreferrer'
          className='inline-flex items-center gap-2 text-[#83C400] text-sm font-semibold hover:text-white transition-colors'
        >
          <MessageCircle className='w-4 h-4' />
          ¿Querés adelantar la conversación? Escribinos por WhatsApp
        </a>
      </motion.div>
    )
  }

  // ===== Resumen para el paso de revisión =====
  const summary: [string, string][] = (
    [
      ['Día y hora', formatSlot(form.slotStart)],
      ['Nombre', form.name],
      ['Email', form.email],
      ['Teléfono', form.phone],
      ['Cómo nos conoció', form.source],
      ['Instagram', form.igHandle],
      ['TikTok', form.tiktokHandle],
      ['Negocio', form.business],
      ['Momento', form.timing],
      ['Ingresos mensuales', form.revenue],
      ['Qué lo motivó', form.motivation],
      ['Compromiso', form.commitment],
      ['Inversión', form.investment],
    ] as [string, string][]
  ).filter(([, v]) => v)

  const selectedOption =
    step.kind === 'radio'
      ? step.options!.find((o) => o.value === form[step.field!])
      : undefined

  return (
    <form onSubmit={handlePrimary} className='flex flex-col gap-6'>
      {/* Progreso */}
      <div className='flex flex-col gap-2'>
        <div className='flex items-center justify-between text-[11px] tracking-[0.25em] uppercase'>
          <span className='text-[#83C400]'>{step.eyebrow}</span>
          <span className='text-white/40'>
            Paso {safeIndex + 1} de {total}
          </span>
        </div>
        <div className='h-1 rounded-full bg-white/10 overflow-hidden'>
          <motion.div
            className='h-full bg-[#83C400] rounded-full'
            animate={{ width: `${((safeIndex + 1) / total) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Contenido del paso */}
      <div className='min-h-80 flex flex-col'>
        <AnimatePresence mode='wait' custom={direction} initial={false}>
          <motion.div
            key={step.id}
            custom={direction}
            variants={variants}
            initial='enter'
            animate='center'
            exit='exit'
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className='flex flex-col gap-5'
          >
            <div className='flex flex-col gap-2'>
              <h3
                className='text-white title uppercase leading-[1.05]'
                style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)' }}
              >
                {step.question}
              </h3>
              {step.help && (
                <p className='text-white/50 text-sm leading-relaxed'>{step.help}</p>
              )}
            </div>

            {/* Datos de contacto */}
            {step.kind === 'contact' && (
              <div className='flex flex-col gap-4'>
                <input
                  type='text'
                  autoFocus
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder='Nombre completo'
                  className={inputClass}
                />
                <input
                  type='email'
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder='Email'
                  className={inputClass}
                />
                <input
                  type='tel'
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  placeholder='Teléfono / WhatsApp'
                  className={inputClass}
                />
              </div>
            )}

            {/* Campo de texto simple */}
            {step.kind === 'text' && (
              <input
                type='text'
                autoFocus
                value={form[step.field!]}
                onChange={(e) => set(step.field!, e.target.value)}
                placeholder={step.placeholder}
                className={inputClass}
              />
            )}

            {/* Textarea */}
            {step.kind === 'textarea' && (
              <textarea
                autoFocus
                rows={4}
                value={form[step.field!]}
                onChange={(e) => set(step.field!, e.target.value)}
                placeholder={step.placeholder}
                className={`${inputClass} resize-none leading-relaxed`}
              />
            )}

            {/* Selector de día y hora */}
            {step.kind === 'schedule' && (
              <SchedulePicker
                value={form.slotStart}
                onChange={(v) => set('slotStart', v)}
              />
            )}

            {/* Opciones tipo radio */}
            {step.kind === 'radio' && (
              <div className='flex flex-col gap-2.5'>
                {step.options!.map((opt) => {
                  const selected = form[step.field!] === opt.value
                  return (
                    <button
                      key={opt.value}
                      type='button'
                      onClick={() => set(step.field!, opt.value)}
                      className={`w-full text-left rounded-xl border px-4 py-3.5 flex items-start gap-3 transition-colors ${
                        selected
                          ? 'border-[#83C400] bg-[#83C400]/10'
                          : 'border-white/10 bg-white/2 hover:border-[#83C400]/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#83C400]' : 'border-white/30'
                        }`}
                      >
                        {selected && (
                          <span className='w-2 h-2 rounded-full bg-[#83C400]' />
                        )}
                      </span>
                      {opt.dot && (
                        <span
                          className='mt-0.5 w-3.5 h-3.5 rounded-full shrink-0'
                          style={{ background: opt.dot }}
                        />
                      )}
                      <span className='flex flex-col gap-0.5 min-w-0'>
                        <span className='text-white text-sm font-medium'>
                          {opt.label}
                        </span>
                        {opt.desc && (
                          <span className='text-white/50 text-xs leading-relaxed'>
                            {opt.desc}
                          </span>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* Aviso al elegir una opción descalificante */}
            {selectedOption?.note && (
              <div className='flex gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3'>
                <MessageCircle className='w-4 h-4 text-amber-400 shrink-0 mt-0.5' />
                <p className='text-amber-200/80 text-xs leading-relaxed'>
                  {selectedOption.note}
                </p>
              </div>
            )}

            {/* Revisión */}
            {step.kind === 'review' && (
              <div className='flex flex-col gap-4'>
                <ul className='flex flex-col divide-y divide-white/5 rounded-xl border border-white/10 bg-white/2'>
                  {summary.map(([label, value]) => (
                    <li key={label} className='flex flex-col gap-0.5 px-4 py-2.5'>
                      <span className='text-white/40 text-[10px] tracking-[0.2em] uppercase'>
                        {label}
                      </span>
                      <span className='text-white text-sm'>{value}</span>
                    </li>
                  ))}
                </ul>

                {disqualified ? (
                  <div className='flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-5'>
                    <p className='text-amber-200/90 text-sm leading-relaxed'>
                      Por tus respuestas, una llamada uno a uno todavía no es el
                      mejor paso. Pero podemos ayudarte igual — escribinos por
                      WhatsApp y te mostramos las opciones que sí encajan con tu
                      momento.
                    </p>
                    <a
                      href={whatsappHref}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='group inline-flex items-center justify-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-3.5 px-6 rounded-full transition-colors text-sm self-start'
                    >
                      <MessageCircle className='w-4 h-4' strokeWidth={2.5} />
                      <span>Hablar por WhatsApp</span>
                    </a>
                  </div>
                ) : (
                  <p className='text-white/50 text-sm leading-relaxed'>
                    Al confirmar, agendamos tu llamada en el calendario y te
                    mandamos la confirmación por email.
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Honeypot anti-spam — oculto para usuarios reales */}
      <input
        type='text'
        name='website'
        tabIndex={-1}
        autoComplete='off'
        aria-hidden='true'
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
        className='sr-only'
      />

      {/* Error de validación (inline, campo del paso actual) */}
      {error && <p className='text-red-400 text-xs -mt-2'>{error}</p>}

      {/*
        Error de envío: panel visible con canal alternativo.
        El backend puede caerse o tardar — si el visitante llegó hasta acá
        no puede irse sin saber cómo contactarnos.
      */}
      {submitError && (
        <div className='flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4'>
          <p className='text-red-200/90 text-sm leading-relaxed'>{submitError}</p>
          <div className='flex flex-wrap items-center gap-4'>
            <a
              href={whatsappHref}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white text-black font-semibold py-2.5 px-5 rounded-full transition-colors text-xs'
            >
              <MessageCircle className='w-4 h-4' strokeWidth={2.5} />
              Hablar por WhatsApp
            </a>
            <a
              href='mailto:gerencia@groupquimera.com'
              className='text-white/60 hover:text-white text-xs underline underline-offset-4 transition-colors'
            >
              o escribinos a gerencia@groupquimera.com
            </a>
          </div>
        </div>
      )}

      {/* Navegación */}
      <div className='flex items-center gap-3'>
        {safeIndex > 0 && (
          <button
            type='button'
            onClick={back}
            disabled={submitting}
            className='inline-flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium px-4 py-3 rounded-full hover:bg-white/5 transition-colors disabled:opacity-40'
          >
            <ArrowLeft className='w-4 h-4' />
            Atrás
          </button>
        )}

        {(!isLast || !disqualified) && (
          <button
            type='submit'
            disabled={submitting}
            className='group inline-flex items-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-3.5 pl-6 pr-2 rounded-full transition-colors text-sm ml-auto disabled:opacity-60 disabled:cursor-wait'
          >
            <span>
              {submitting
                ? 'Agendando...'
                : isLast
                  ? 'Confirmar y agendar'
                  : 'Siguiente'}
            </span>
            <span className='w-9 h-9 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
              <ArrowUpRight
                className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors'
                strokeWidth={2.5}
              />
            </span>
          </button>
        )}
      </div>
    </form>
  )
}
