import { Mic, MicOff, X, Loader2, AlertCircle, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useVoiceAgent, type AgentState } from '../../hooks/useVoiceAgent'
import { LeadForm } from './LeadForm'

interface ChatPanelProps {
  onClose: () => void
}

const STATUS_TEXT: Record<AgentState, { primary: string; secondary: string }> = {
  idle: { primary: 'Tocá para empezar', secondary: 'El asistente te saluda' },
  connecting: { primary: 'Conectando...', secondary: 'Un momento' },
  connected: { primary: 'En vivo', secondary: 'Hablá naturalmente' },
  listening: { primary: 'Escuchando...', secondary: 'Te oigo' },
  thinking: { primary: 'Pensando...', secondary: 'Procesando tu mensaje' },
  speaking: { primary: 'Hablando...', secondary: 'Quimera AI' },
  error: { primary: 'Error de conexión', secondary: 'Tocá para reintentar' },
}

const PAGE_CONTEXTS: Record<string, { greeting: string; context: string }> = {
  '/': {
    greeting:
      'Hola, soy el asistente de Quimera. Veo que estás en el inicio — contame, ¿qué problema del negocio te trajo por acá?',
    context:
      'El visitante está en la HOME del sitio (la página de inicio). Es una primera visita típica. Arrancá detectando el dolor real, no preguntes qué servicio busca.',
  },
  '/services': {
    greeting:
      'Hola, vi que estás mirando la página de servicios. Decime, ¿qué problema querés resolver?',
    context:
      'El visitante está en la página de SERVICIOS. Está evaluando qué contratar pero saltate la lista de servicios y andá directo al dolor concreto. Pregunta qué le pasa, no qué necesita.',
  },
  '/proyectos': {
    greeting:
      'Hola, ¿revisando los proyectos? Contame, ¿qué proyecto traés en mente?',
    context:
      'El visitante está en la página de PROYECTOS (el portfolio). Probablemente tiene un proyecto definido o quiere referencias de casos. Indagá qué tipo de negocio tiene y qué problema lo trajo.',
  },
  '/nosotros': {
    greeting:
      'Hola, veo que estás conociendo al equipo. ¿Qué te trajo a Quimera hoy?',
    context:
      'El visitante está en la página NOSOTROS (sobre el equipo). Probablemente está validando confianza antes de avanzar. Detectá el dolor y movelo a hablar con el equipo concreto.',
  },
  '/contacto': {
    greeting:
      'Hola, llegaste hasta la página de contacto. ¿Qué necesitás que resolvamos?',
    context:
      'El visitante está en la página de CONTACTO — alta intención de avanzar. Saltate las preguntas largas, detectá el dolor en 1-2 turnos y abrí el formulario rápido.',
  },
}

const DEFAULT_PAGE = PAGE_CONTEXTS['/']

export const ChatPanel = ({ onClose }: ChatPanelProps) => {
  const location = useLocation()
  const pageInfo = PAGE_CONTEXTS[location.pathname] ?? DEFAULT_PAGE

  const {
    state,
    error,
    transcript,
    capturedLead,
    showLeadForm,
    userLevel,
    botLevel,
    start,
    stop,
    restart,
    submitLeadForm,
    cancelLeadForm,
  } = useVoiceAgent({
    greeting: pageInfo.greeting,
    pageContext: pageInfo.context,
  })

  const transcriptRef = useRef<HTMLDivElement>(null)

  const isLive = state !== 'idle' && state !== 'error' && state !== 'connecting'
  const status = STATUS_TEXT[state]

  // Visualización reactiva al audio real
  const combinedLevel = useTransform(
    [userLevel, botLevel],
    (latest: number[]) => Math.max(latest[0], latest[1]),
  )
  const outerScale = useTransform(combinedLevel, [0, 1], [1, 1.28])
  const middleScale = useTransform(combinedLevel, [0, 1], [1, 1.16])
  const innerScale = useTransform(combinedLevel, [0, 1], [1, 1.08])
  const outerOpacity = useTransform(combinedLevel, [0, 0.4, 1], [0.15, 0.32, 0.5])
  const middleOpacity = useTransform(combinedLevel, [0, 0.4, 1], [0.25, 0.45, 0.6])
  const innerOpacity = useTransform(combinedLevel, [0, 0.4, 1], [0.4, 0.55, 0.7])
  const buttonScale = useTransform(botLevel, [0, 1], [1, 1.05])

  // Auto-start cuando se abre el modal
  useEffect(() => {
    start()
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ESC cierra
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stop()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stop, onClose])

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTo({
        top: transcriptRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [transcript])

  // Auto-recover: si el usuario habla FUERTE y SOSTENIDO pero el estado sigue
  // en 'connected' sin pasar a 'listening', la conexión está trabada → reiniciar.
  // Thresholds conservadores para evitar resets falsos por ruido o por demora
  // normal del UserStartedSpeaking de Deepgram.
  useEffect(() => {
    if (state !== 'connected') return
    let speakingStart: number | null = null
    const unsubscribe = userLevel.on('change', (level: number) => {
      // 0.12 = voz real (no ruido ambiente ni respiración)
      if (level > 0.12) {
        if (speakingStart === null) {
          speakingStart = Date.now()
        } else if (Date.now() - speakingStart > 7000) {
          // 7s: si Deepgram realmente no detectó la voz en todo este tiempo
          // la conexión está rota — antes el umbral era 2.5s y reseteaba
          // monólogos legítimos.
          console.warn('[auto-recover] estado trabado en connected, reiniciando')
          speakingStart = null
          void restart()
        }
      } else {
        speakingStart = null
      }
    })
    return unsubscribe
  }, [state, userLevel, restart])

  const handleClose = () => {
    stop()
    onClose()
  }

  const handleMicClick = () => {
    if (state === 'error' || state === 'idle') start()
    else stop()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md'
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className='relative w-full max-w-lg h-160 bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-2xl shadow-black/60'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0'>
          <div className='flex items-center gap-3'>
            <span className='relative flex w-2 h-2'>
              {isLive && (
                <span className='absolute inset-0 rounded-full bg-[#83C400] animate-ping'></span>
              )}
              <span
                className={`relative w-2 h-2 rounded-full ${
                  isLive ? 'bg-[#83C400]' : state === 'error' ? 'bg-red-500' : 'bg-white/30'
                }`}
              ></span>
            </span>
            <span className='text-white title text-lg uppercase tracking-wider'>Quimera AI</span>
            {capturedLead && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className='ml-2 px-2.5 py-0.5 bg-[#83C400]/15 border border-[#83C400]/40 text-[#83C400] text-[10px] font-semibold rounded-full uppercase tracking-wider flex items-center gap-1'
              >
                <span>✓</span> Lead capturado
              </motion.span>
            )}
          </div>
          <div className='flex items-center gap-1'>
            <button
              onClick={() => void restart()}
              disabled={state === 'connecting'}
              className='text-white/50 hover:text-white transition-colors w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 cursor-pointer disabled:opacity-40 disabled:cursor-wait'
              aria-label='Reiniciar conversación'
              title='Si el bot se queda trabado, tocá acá'
            >
              <RotateCcw className='w-4 h-4' />
            </button>
            <button
              onClick={handleClose}
              className='text-white/50 hover:text-white transition-colors w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 cursor-pointer'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5' />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showLeadForm && (
            <LeadForm
              key='lead-form'
              onSubmit={submitLeadForm}
              onCancel={cancelLeadForm}
            />
          )}
        </AnimatePresence>

        {!showLeadForm && (
        <>
        {/* Visualizer reactivo al audio */}
        <div className='flex flex-col items-center pt-6 pb-4 gap-3 shrink-0'>
          <div className='relative w-40 h-40 flex items-center justify-center'>
            {/* Halo difuso que pulsa con el audio */}
            <motion.span
              style={{ scale: outerScale, opacity: outerOpacity }}
              className={`absolute inset-0 rounded-full blur-3xl ${
                state === 'error' ? 'bg-red-500/40' : 'bg-[#83C400]/40'
              }`}
            />
            <motion.span
              style={{ scale: middleScale, opacity: middleOpacity }}
              className={`absolute inset-3 rounded-full blur-2xl ${
                state === 'error' ? 'bg-red-500/30' : 'bg-[#83C400]/30'
              }`}
            />
            <motion.span
              style={{ scale: innerScale, opacity: innerOpacity }}
              className={`absolute inset-6 rounded-full blur-xl ${
                state === 'error' ? 'bg-red-400/40' : 'bg-[#a8e635]/40'
              }`}
            />

            {/* Orb */}
            <motion.button
              onClick={handleMicClick}
              disabled={state === 'connecting'}
              style={isLive ? { scale: buttonScale } : undefined}
              className={`relative w-32 h-32 rounded-full overflow-hidden flex items-center justify-center cursor-pointer disabled:cursor-wait transition-shadow duration-300 ${
                state === 'error'
                  ? 'shadow-2xl shadow-red-500/40 ring-1 ring-red-500/50'
                  : 'shadow-2xl shadow-[#83C400]/40 ring-1 ring-white/10'
              }`}
            >
              {/* Base esférica oscura */}
              <span
                className='absolute inset-0 rounded-full'
                style={{
                  background:
                    state === 'error'
                      ? 'radial-gradient(circle at 50% 50%, #ef4444 0%, #7f1d1d 100%)'
                      : 'radial-gradient(circle at 50% 50%, #83C400 0%, #2d4d00 100%)',
                }}
              />

              {/* Blob fluyendo 1 — manchón claro */}
              <motion.span
                animate={{ x: [-22, 18, -22], y: [-16, 14, -16] }}
                transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
                className='absolute inset-0 rounded-full blur-md'
                style={{
                  background:
                    state === 'error'
                      ? 'radial-gradient(circle at 30% 30%, #fca5a5 0%, transparent 45%)'
                      : 'radial-gradient(circle at 30% 30%, #cdf76b 0%, transparent 45%)',
                }}
              />

              {/* Blob fluyendo 2 — manchón oscuro */}
              <motion.span
                animate={{ x: [16, -14, 16], y: [12, -18, 12] }}
                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                className='absolute inset-0 rounded-full blur-md'
                style={{
                  background:
                    state === 'error'
                      ? 'radial-gradient(circle at 70% 65%, #450a0a 0%, transparent 40%)'
                      : 'radial-gradient(circle at 70% 65%, #1a2f00 0%, transparent 40%)',
                }}
              />

              {/* Blob fluyendo 3 — acento brillante */}
              <motion.span
                animate={{ x: [-12, 24, -12], y: [18, -12, 18] }}
                transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
                className='absolute inset-0 rounded-full blur-lg mix-blend-screen'
                style={{
                  background:
                    state === 'error'
                      ? 'radial-gradient(circle at 50% 50%, #fecaca 0%, transparent 35%)'
                      : 'radial-gradient(circle at 50% 50%, #bcef5a 0%, transparent 35%)',
                }}
              />

              {/* Highlight (top-left) — ilusión de esfera */}
              <span
                className='absolute inset-0 rounded-full'
                style={{
                  background:
                    'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.5) 0%, transparent 50%)',
                }}
              />
              {/* Sombra (bottom-right) — ilusión de esfera */}
              <span
                className='absolute inset-0 rounded-full'
                style={{
                  background:
                    'radial-gradient(circle at 70% 85%, rgba(0,0,0,0.5) 0%, transparent 55%)',
                }}
              />

              {/* Icono */}
              <span className={`relative z-10 ${state === 'error' ? 'text-white' : 'text-black/90'}`}>
                {state === 'connecting' ? (
                  <Loader2 className='w-8 h-8 animate-spin' strokeWidth={2.2} />
                ) : state === 'error' ? (
                  <AlertCircle className='w-8 h-8' strokeWidth={2.2} />
                ) : isLive ? (
                  <MicOff className='w-8 h-8' strokeWidth={2.2} />
                ) : (
                  <Mic className='w-8 h-8' strokeWidth={2.2} />
                )}
              </span>
            </motion.button>
          </div>

          <div className='text-center flex flex-col gap-1'>
            <p className='text-white text-sm font-medium'>{status.primary}</p>
            <p className='text-white/40 text-[10px] uppercase tracking-[0.2em]'>
              {status.secondary}
            </p>
          </div>
        </div>

        {/* Transcript */}
        <div
          ref={transcriptRef}
          className='flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-2.5 border-t border-white/5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          {transcript.length === 0 ? (
            <div className='flex-1 flex items-center justify-center'>
              <p className='text-white/25 text-[10px] uppercase tracking-[0.25em] text-center px-6'>
                La conversación aparece acá
              </p>
            </div>
          ) : (
            transcript.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-sm leading-snug ${
                  msg.role === 'user'
                    ? 'self-end bg-[#83C400]/15 border border-[#83C400]/25 text-white rounded-br-sm'
                    : 'self-start bg-white/5 border border-white/10 text-white/90 rounded-bl-sm'
                }`}
              >
                {msg.content}
              </motion.div>
            ))
          )}
          {error && (
            <div className='self-center text-red-400/80 text-xs text-center px-4 py-2 max-w-80'>
              {error}
            </div>
          )}
        </div>
        </>
        )}
      </motion.div>
    </motion.div>
  )
}
