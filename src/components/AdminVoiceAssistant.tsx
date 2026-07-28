import { useCallback, useMemo } from 'react'
import { Mic, MicOff, Loader2, AlertCircle } from 'lucide-react'
import { motion, useTransform } from 'motion/react'
import { useVoiceAgent, type VoiceFunctionCall } from '../hooks/useVoiceAgent'
import { getToken, adminGenerateDraft, type AdminPost, type Lead } from '../lib/blogApi'

/** Secciones del panel a las que el copiloto puede navegar. */
export type AdminSection = 'overview' | 'leads' | 'agenda' | 'articles' | 'projects'

const SECCION_MAP: Record<string, AdminSection> = {
  resumen: 'overview',
  leads: 'leads',
  agenda: 'agenda',
  articulos: 'articles',
  proyectos: 'projects',
}

interface Props {
  posts: AdminPost[]
  leads: Lead[]
  onNavigate: (s: AdminSection) => void
  /** Se llama después de crear un borrador, para refrescar la lista. */
  onPostCreated: () => void | Promise<void>
}

const fmtFecha = (iso: string) => {
  const d = new Date(iso)
  return `${d.toLocaleDateString('es-BO', { day: 'numeric', month: 'long' })} a las ${d.toLocaleTimeString(
    'es-BO',
    { hour: '2-digit', minute: '2-digit' },
  )}`
}

/**
 * Copiloto de voz del panel: un orbe en la esquina, sin texto — la
 * conversación es 100% por voz. Usa el mismo motor que el bot público
 * (Deepgram Voice Agent vía el relay) pero con el agente admin: otro prompt
 * y otras tools, que se ejecutan acá contra la API del panel.
 *
 * V1 segura: lee datos, crea BORRADORES y navega. No publica ni borra.
 */
export const AdminVoiceAssistant = ({ posts, leads, onNavigate, onPostCreated }: Props) => {
  const initPayload = useMemo(
    () => ({ type: 'init', mode: 'admin', token: getToken() ?? '' }),
    [],
  )

  // Ejecuta las herramientas que pide el agente y devuelve el texto que dirá.
  const onFunctionCall = useCallback(
    async (call: VoiceFunctionCall): Promise<string> => {
      const nowMs = new Date().getTime()

      switch (call.name) {
        case 'resumen_del_dia': {
          const nuevos = leads.filter((l) => l.status === 'nuevo').length
          const llamadas = leads.filter(
            (l) => l.scheduledAt && new Date(l.scheduledAt).getTime() >= nowMs,
          ).length
          const publicados = posts.filter((p) => p.published).length
          const borradores = posts.length - publicados
          return `Leads nuevos: ${nuevos}. Llamadas próximas: ${llamadas}. Artículos publicados: ${publicados}. Borradores: ${borradores}.`
        }

        case 'listar_leads': {
          const estado =
            typeof call.arguments.estado === 'string' ? call.arguments.estado : undefined
          const list = estado ? leads.filter((l) => l.status === estado) : leads
          if (!list.length) {
            return estado ? `No hay leads en estado ${estado}.` : 'No hay leads todavía.'
          }
          const top = list
            .slice(0, 3)
            .map(
              (l) =>
                `${l.name || l.email}${l.business ? ` de ${l.business}` : ''}, estado ${l.status}`,
            )
            .join('; ')
          const resto = list.length > 3 ? ` Y ${list.length - 3} más.` : ''
          return `Hay ${list.length} lead${list.length === 1 ? '' : 's'}${
            estado ? ` en estado ${estado}` : ''
          }: ${top}.${resto}`
        }

        case 'proximas_llamadas': {
          const list = leads
            .filter((l) => l.scheduledAt && new Date(l.scheduledAt).getTime() >= nowMs)
            .sort(
              (a, b) =>
                new Date(a.scheduledAt as string).getTime() -
                new Date(b.scheduledAt as string).getTime(),
            )
          if (!list.length) return 'No tenés llamadas agendadas próximamente.'
          const top = list
            .slice(0, 3)
            .map((l) => `${l.name || l.email} el ${fmtFecha(l.scheduledAt as string)}`)
            .join('; ')
          const resto = list.length > 3 ? ` Y ${list.length - 3} más.` : ''
          return `Tenés ${list.length} llamada${list.length === 1 ? '' : 's'}: ${top}.${resto}`
        }

        case 'listar_articulos': {
          if (!posts.length) return 'No hay artículos todavía.'
          const top = posts
            .slice(0, 3)
            .map((p) => `"${p.title}", ${p.published ? 'publicado' : 'borrador'}`)
            .join('; ')
          const resto = posts.length > 3 ? ` Y ${posts.length - 3} más.` : ''
          return `Hay ${posts.length} artículos: ${top}.${resto}`
        }

        case 'crear_borrador_blog': {
          const titulo =
            typeof call.arguments.titulo === 'string' ? call.arguments.titulo.trim() : ''
          if (!titulo) {
            return 'Falta el título. Preguntale al admin cómo quiere que se llame el artículo.'
          }
          const tema = typeof call.arguments.tema === 'string' ? call.arguments.tema.trim() : ''
          // El backend investiga en internet y redacta; devuelve el borrador al
          // instante y completa el contenido en segundo plano (~1 min).
          await adminGenerateDraft(titulo, tema || undefined)
          await onPostCreated()
          // Refresco diferido: para cuando la redacción terminó.
          window.setTimeout(() => void onPostCreated(), 75000)
          return `Borrador "${titulo}" creado. Estoy investigando el tema en internet y escribiéndolo: en un minuto queda listo como BORRADOR en Artículos. Avisale al admin que lo estás escribiendo y que todavía no está terminado.`
        }

        case 'ir_a_seccion': {
          const key =
            typeof call.arguments.seccion === 'string' ? call.arguments.seccion.toLowerCase() : ''
          const target = SECCION_MAP[key]
          if (!target) {
            return 'No reconocí esa sección. Las secciones son: resumen, leads, agenda, artículos y proyectos.'
          }
          onNavigate(target)
          return `Listo, abrí ${key}.`
        }

        default:
          return `No tengo la función ${call.name}.`
      }
    },
    [leads, posts, onNavigate, onPostCreated],
  )

  const { state, error, start, stop, userLevel, botLevel } = useVoiceAgent({
    initPayload,
    onFunctionCall,
  })

  const active = state !== 'idle' && state !== 'error'
  const speaking = state === 'speaking'

  // El halo respira con el volumen: la voz del bot cuando habla, la del admin
  // cuando escucha. Ambos transforms se crean siempre (regla de hooks).
  const botScale = useTransform(botLevel, [0, 1], [1, 1.5])
  const botOpacity = useTransform(botLevel, [0, 1], [0.25, 0.6])
  const userScale = useTransform(userLevel, [0, 1], [1, 1.35])
  const userOpacity = useTransform(userLevel, [0, 1], [0.15, 0.5])

  const toggle = () => {
    if (active) stop()
    else void start()
  }

  const icon =
    state === 'connecting' ? (
      <Loader2 className='w-6 h-6 animate-spin' strokeWidth={2.5} />
    ) : state === 'error' ? (
      <AlertCircle className='w-6 h-6' strokeWidth={2.5} />
    ) : active ? (
      <MicOff className='w-6 h-6' strokeWidth={2.5} />
    ) : (
      <Mic className='w-6 h-6' strokeWidth={2.5} />
    )

  const label =
    state === 'error'
      ? (error ?? 'Error del asistente — clic para reintentar')
      : active
        ? 'Terminar conversación'
        : 'Hablar con el asistente'

  return (
    <motion.button
      onClick={toggle}
      title={label}
      aria-label={label}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      className='fixed bottom-8 right-8 z-50 cursor-pointer'
    >
      {/* Halo que respira con la voz (solo en vivo) */}
      {active && (
        <motion.span
          style={{
            scale: speaking ? botScale : userScale,
            opacity: speaking ? botOpacity : userOpacity,
          }}
          className='absolute inset-0 rounded-full bg-[#83C400] blur-md pointer-events-none'
        />
      )}

      {/* Pulsos en reposo — invitan a hablar */}
      {!active && state !== 'error' && (
        <>
          <span className='absolute inset-0 rounded-full bg-[#83C400]/40 animate-ping pointer-events-none'></span>
          <span
            className='absolute inset-0 rounded-full bg-[#83C400]/25 animate-ping pointer-events-none'
            style={{ animationDelay: '0.7s', animationDuration: '2.2s' }}
          ></span>
        </>
      )}

      {/* Orbe */}
      <span
        className={`relative flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-colors ${
          state === 'error'
            ? 'bg-red-500 text-white shadow-red-500/40'
            : 'bg-[#83C400] text-black shadow-[#83C400]/40 hover:shadow-[#83C400]/60'
        }`}
      >
        {icon}
      </span>
    </motion.button>
  )
}
