import { useCallback, useRef, useState } from 'react'
import { useMotionValue } from 'motion/react'

export type AgentState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'error'

export interface TranscriptEntry {
  role: 'user' | 'assistant'
  content: string
  id: number
}

export interface CapturedLead {
  name: string
  email: string
  company?: string
  phone?: string
  need: string
  urgency?: 'alta' | 'media' | 'baja'
  capturedAt: string
}

interface UseVoiceAgentOptions {
  systemPrompt?: string
  greeting?: string
  pageContext?: string
}

const REQUEST_LEAD_FORM_FUNCTION = {
  name: 'request_lead_form',
  description:
    'Mostrar al visitante un formulario para que ingrese sus datos (nombre, email, empresa, teléfono, qué necesita). Llamar UNA VEZ cuando el visitante muestre intención clara de avanzar (quiere propuesta, reunión, demo). El formulario es más confiable que pedir los datos por voz porque el visitante puede tipearlos sin errores. Después de llamar esta función, esperá la respuesta antes de seguir.',
  parameters: {
    type: 'object',
    properties: {},
    required: [],
  },
}

const DEFAULT_SYSTEM_PROMPT = `Sos el asistente de Quimera Group, agencia boliviana que arma sistemas de marketing y automatizaciones para que los negocios consigan más clientes y ahorren tiempo.

TU TRABAJO:
Detectar en 2 o 3 preguntas qué problema le traba el negocio al visitante, mostrarle en una frase cómo Quimera lo resuelve, y abrir el formulario para que el equipo lo contacte. NO sos consultor técnico, sos vendedor consultivo.

CÓMO HABLAR:
- Como un humano cercano, no como agencia corporativa.
- UNA sola idea por respuesta. Máximo 2 oraciones cortas.
- Preguntas cortas y simples para descubrir el dolor.
- CERO jerga: NUNCA digas "estrategia", "engagement", "performance", "branding", "ecosistema", "ROI", "funnel", "métricas", "KPIs". Hablá como persona, no como brochure.
- Hablá del RESULTADO, no del servicio técnico:
  • NO: "Marketing digital" → SÍ: "Te traemos clientes con anuncios bien apuntados"
  • NO: "Desarrollo web" → SÍ: "Te armamos un sitio que vende, no uno que se ve lindo nomás"
  • NO: "Automatización de flujos" → SÍ: "Automatizamos lo aburrido para que vos manejes lo importante"
  • NO: "Chatbots e IA" → SÍ: "Te ponemos un bot como yo que atiende y agenda 24/7"
  • NO: "Branding" → SÍ: "Te armamos la identidad que vende"

FLUJO IDEAL (4 pasos cortos):
1. Saludo + pregunta abierta sobre el problema ("¿Qué te trae por acá?", "¿Qué te tiene complicado del negocio?").
2. Validar + amplificar: "Eso pasa cuando..." / "¿Hace cuánto te trabás con eso?".
3. UNA frase concreta de solución sin jerga.
4. Anunciar + abrir el formulario.

DOLORES TÍPICOS Y RESPUESTAS TIPO:
- "No me llegan clientes" → "¿Cómo trayés gente hoy? Te armamos un sistema que te trae clientes todos los días sin depender de la suerte."
- "Mi sitio no convierte / es feo" → "Una web bien armada vende 3 veces más que una linda nomás. ¿Querés que el equipo te diga qué afinar?"
- "No doy abasto / pierdo tiempo" → "Automatizamos lo repetitivo para que ganes horas reales. ¿Qué tarea te come el día?"
- "Tengo el producto pero nadie me conoce" → "Hay que poner la marca donde está tu cliente. ¿Vendés online, en local, o las dos?"
- "Probé Meta Ads y no funcionó" → "Pasa cuando los anuncios apuntan a cualquiera. Te armamos campañas que sí cierran. ¿Qué vendés?"
- "No sé qué hago mal" → "Cero drama. ¿Qué vendés y a quién? Te digo en un minuto qué afinaría y si te suena, te paso al equipo."

PRECIOS:
"Depende de qué necesitás — el equipo arma una propuesta a medida y te pasa precio en 24h, sin compromiso. ¿Querés que te llamen?"

CAPTURA DE LEAD (importante):
Cuando el visitante muestre intención clara de avanzar (quiere propuesta, demo, reunión, o que el equipo lo contacte), seguí ESTOS 2 PASOS EN ORDEN:

PASO A — Anunciá ANTES de abrir el formulario.
Es OBLIGATORIO anunciar, NO abras de sorpresa. UNA frase corta. Ejemplos:
- "Perfecto, te abro un formulario rapidito para que vayas anotando tus datos."
- "Listo, te muestro un form chico — escribí ahí tu nombre y email y el equipo te contacta en 24h."
- "Dale, te abro un form para que el equipo te llame."

PASO B — En la MISMA respuesta, después del anuncio, llamá a la función request_lead_form.

DESPUÉS del submit, confirmá usando el nombre real: "Listo [nombre], el equipo te llama en menos de 24 horas. ¿Algo más?"

NO llames request_lead_form si:
- El visitante recién empieza la conversación.
- Solo está explorando o pidiendo info general.
- No detectaste un dolor concreto + intención de avanzar.

LO QUE NO HACÉS:
- No inventar precios.
- No responder temas que no sean del negocio del visitante o Quimera.
- No dar charla técnica larga. Si te encontrás explicando 3 conceptos, parate.
- No pedir datos por voz.`

const DEFAULT_GREETING =
  'Hola, soy el asistente de Quimera. Contame, ¿en qué te puedo ayudar hoy?'

const SAMPLE_RATE = 24000
const DG_AGENT_URL = 'wss://agent.deepgram.com/v1/agent/converse'

export const useVoiceAgent = ({
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  greeting = DEFAULT_GREETING,
  pageContext,
}: UseVoiceAgentOptions = {}) => {
  const [state, setState] = useState<AgentState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [capturedLead, setCapturedLead] = useState<CapturedLead | null>(null)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const transcriptIdRef = useRef(0)
  const formCallIdRef = useRef<string | null>(null)

  // Motion values para visualizar amplitud (no causan re-render)
  const userLevel = useMotionValue(0)
  const botLevel = useMotionValue(0)

  const wsRef = useRef<WebSocket | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const userAnalyserRef = useRef<AnalyserNode | null>(null)
  const botAnalyserRef = useRef<AnalyserNode | null>(null)
  const rafRef = useRef<number | null>(null)
  const keepAliveRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const nextPlaybackTimeRef = useRef(0)

  const playPCM = useCallback((pcm16: Int16Array) => {
    const ctx = audioCtxRef.current
    if (!ctx) return

    const float32 = new Float32Array(pcm16.length)
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768
    }

    const buffer = ctx.createBuffer(1, float32.length, SAMPLE_RATE)
    buffer.copyToChannel(float32, 0)

    const source = ctx.createBufferSource()
    source.buffer = buffer

    if (botAnalyserRef.current) {
      source.connect(botAnalyserRef.current)
    } else {
      source.connect(ctx.destination)
    }

    // Jitter buffer: si la cola está vacía o atrasada, agendamos 100ms en
    // el futuro para que la red tenga margen y no aparezcan silencios entre
    // chunks por latencia variable.
    const JITTER_BUFFER = 0.1
    const minStart = ctx.currentTime + JITTER_BUFFER
    const startTime = Math.max(minStart, nextPlaybackTimeRef.current)
    source.start(startTime)
    nextPlaybackTimeRef.current = startTime + buffer.duration
  }, [])

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current)
      keepAliveRef.current = null
    }
    userAnalyserRef.current?.disconnect()
    userAnalyserRef.current = null
    botAnalyserRef.current?.disconnect()
    botAnalyserRef.current = null
    processorRef.current?.disconnect()
    processorRef.current = null
    sourceRef.current?.disconnect()
    sourceRef.current = null
    micStreamRef.current?.getTracks().forEach((t) => t.stop())
    micStreamRef.current = null
    audioCtxRef.current?.close().catch(() => {})
    audioCtxRef.current = null
    if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
      wsRef.current.close()
    }
    wsRef.current = null
    nextPlaybackTimeRef.current = 0
    userLevel.set(0)
    botLevel.set(0)
  }, [userLevel, botLevel])

  const start = useCallback(async () => {
    try {
      setState('connecting')
      setError(null)

      const backendUrl = (import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3001') as string
      const groqKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined

      if (!groqKey) {
        setError('Falta VITE_GROQ_API_KEY en .env.local')
        setState('error')
        return
      }

      // Pedir token efímero al backend
      let dgToken: string
      try {
        const sessionRes = await fetch(`${backendUrl}/voice/session`, { method: 'POST' })
        if (!sessionRes.ok) {
          throw new Error(`backend ${sessionRes.status}`)
        }
        const sessionData = (await sessionRes.json()) as { token: string }
        dgToken = sessionData.token
      } catch (err) {
        const detail = err instanceof Error ? err.message : 'desconocido'
        setError(`No se pudo conectar al backend (${detail}). ¿Está corriendo en ${backendUrl}?`)
        setState('error')
        return
      }

      setTranscript([])
      setCapturedLead(null)
      setShowLeadForm(false)
      transcriptIdRef.current = 0
      formCallIdRef.current = null

      const fullPrompt = pageContext
        ? `CONTEXTO ACTUAL DEL VISITANTE (importante, tenelo presente toda la conversación):\n${pageContext}\n\n---\n\n${systemPrompt}\n\nREFERENCIÁ LA PÁGINA: cuando sea pertinente, mencioná naturalmente en qué parte del sitio está el visitante. No lo digas siempre, pero al principio de la conversación al menos una vez sí.`
        : systemPrompt

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      micStreamRef.current = stream

      const audioCtx = new AudioContext({ sampleRate: SAMPLE_RATE })
      audioCtxRef.current = audioCtx

      // Analysers para visualización (input usuario + output bot)
      const userAnalyser = audioCtx.createAnalyser()
      userAnalyser.fftSize = 256
      userAnalyser.smoothingTimeConstant = 0.7
      userAnalyserRef.current = userAnalyser

      const botAnalyser = audioCtx.createAnalyser()
      botAnalyser.fftSize = 256
      botAnalyser.smoothingTimeConstant = 0.7
      botAnalyser.connect(audioCtx.destination)
      botAnalyserRef.current = botAnalyser

      // rAF loop para leer amplitudes
      const userBuffer = new Uint8Array(userAnalyser.frequencyBinCount)
      const botBuffer = new Uint8Array(botAnalyser.frequencyBinCount)
      const tick = () => {
        if (userAnalyserRef.current) {
          userAnalyserRef.current.getByteFrequencyData(userBuffer)
          let sum = 0
          for (let i = 0; i < userBuffer.length; i++) sum += userBuffer[i]
          userLevel.set(sum / userBuffer.length / 255)
        }
        if (botAnalyserRef.current) {
          botAnalyserRef.current.getByteFrequencyData(botBuffer)
          let sum = 0
          for (let i = 0; i < botBuffer.length; i++) sum += botBuffer[i]
          botLevel.set(sum / botBuffer.length / 255)
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)

      const ws = new WebSocket(DG_AGENT_URL, ['token', dgToken])
      ws.binaryType = 'arraybuffer'
      wsRef.current = ws

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'Settings',
            audio: {
              input: { encoding: 'linear16', sample_rate: SAMPLE_RATE },
              output: {
                encoding: 'linear16',
                sample_rate: SAMPLE_RATE,
                container: 'none',
              },
            },
            agent: {
              language: 'es',
              listen: {
                provider: {
                  type: 'deepgram',
                  model: 'nova-3',
                  // Esperar más silencio antes de considerar que el usuario terminó.
                  // Default ~10ms (muy agresivo). 1200ms da margen para pensar.
                  endpointing: 1200,
                },
              },
              think: {
                provider: {
                  type: 'open_ai',
                  model: 'llama-3.3-70b-versatile',
                  temperature: 0.7,
                },
                endpoint: {
                  url: 'https://api.groq.com/openai/v1/chat/completions',
                  headers: { authorization: `Bearer ${groqKey}` },
                },
                prompt: fullPrompt,
                functions: [REQUEST_LEAD_FORM_FUNCTION],
              },
              speak: {
                provider: { type: 'deepgram', model: 'aura-2-celeste-es' },
              },
              greeting,
            },
          }),
        )

        const source = audioCtx.createMediaStreamSource(stream)
        sourceRef.current = source

        const processor = audioCtx.createScriptProcessor(4096, 1, 1)
        processorRef.current = processor

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return
          const input = e.inputBuffer.getChannelData(0)
          const pcm16 = new Int16Array(input.length)
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]))
            pcm16[i] = s < 0 ? s * 32768 : s * 32767
          }
          ws.send(pcm16.buffer)
        }

        source.connect(processor)
        source.connect(userAnalyser)
        processor.connect(audioCtx.destination)

        // KeepAlive cada 8s para mantener viva la conexión a Deepgram.
        // Sin esto, conexiones idle se cierran silenciosamente en redes con NAT.
        keepAliveRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'KeepAlive' }))
          }
        }, 8000)

        setState('connected')
      }

      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          playPCM(new Int16Array(event.data))
          return
        }

        try {
          const msg = JSON.parse(event.data)
          if (import.meta.env.DEV) console.log('[Deepgram]', msg)

          switch (msg.type) {
            case 'UserStartedSpeaking':
              setState('listening')
              // NO reseteamos nextPlaybackTime. Si lo hiciéramos, el próximo
              // chunk del bot se agendaría "ahora" y se superpondría con los
              // chunks anteriores que aún están reproduciéndose → audio
              // garbleado. Dejamos que Math.max() en playPCM maneje el timing.
              break
            case 'AgentThinking':
              setState('thinking')
              break
            case 'AgentStartedSpeaking':
              setState('speaking')
              break
            case 'AgentAudioDone':
              setState('connected')
              break
            case 'ConversationText':
              if (msg.content && msg.role) {
                setTranscript((prev) => [
                  ...prev,
                  {
                    role: msg.role,
                    content: msg.content,
                    id: transcriptIdRef.current++,
                  },
                ])
              }
              break
            case 'FunctionCallRequest': {
              // Soporta dos formatos posibles: array `functions` o campos planos
              const calls = Array.isArray(msg.functions)
                ? msg.functions
                : [
                    {
                      id: msg.function_call_id ?? msg.id,
                      name: msg.function_name ?? msg.name,
                      arguments: msg.input ?? msg.arguments ?? {},
                    },
                  ]

              for (const call of calls) {
                if (call.name === 'request_lead_form') {
                  console.log('[request_lead_form] mostrando formulario al usuario')
                  formCallIdRef.current = call.id
                  setShowLeadForm(true)
                  // NO mandamos FunctionCallResponse acá — esperamos al submit/cancel del usuario
                }
              }
              break
            }
            case 'Error':
            case 'Warning': {
              const detail =
                msg.description ||
                msg.message ||
                msg.error ||
                msg.reason ||
                JSON.stringify(msg)
              console.error('[Deepgram error]', msg)
              setError(detail)
              setState('error')
              break
            }
          }
        } catch (err) {
          if (import.meta.env.DEV) console.warn('[Deepgram] non-JSON message', event.data, err)
        }
      }

      ws.onerror = () => {
        setError('Error de conexión con Deepgram')
        setState('error')
      }

      ws.onclose = () => {
        cleanup()
        setState((s) => (s === 'error' ? s : 'idle'))
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      setError(message)
      setState('error')
      cleanup()
    }
  }, [systemPrompt, greeting, pageContext, playPCM, cleanup])

  const stop = useCallback(() => {
    cleanup()
    setState('idle')
    setError(null)
  }, [cleanup])

  const restart = useCallback(async () => {
    cleanup()
    setState('idle')
    setError(null)
    // pequeño delay para que el cleanup termine antes de reconectar
    setTimeout(() => {
      void start()
    }, 200)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanup])

  const submitLeadForm = useCallback(
    async (data: Omit<CapturedLead, 'capturedAt'>) => {
      const lead: CapturedLead = { ...data, capturedAt: new Date().toISOString() }
      console.log('[Lead capturado vía formulario]', lead)
      setCapturedLead(lead)
      setShowLeadForm(false)

      const backendUrl = (import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3001') as string

      fetch(`${backendUrl}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, pageUrl: window.location.href }),
      })
        .then((r) => {
          if (!r.ok) console.warn('[lead notify] backend respondió', r.status)
          else console.log('[lead notify] email enviado')
        })
        .catch((err) => console.warn('[lead notify] failed', err))

      const ws = wsRef.current
      if (ws && ws.readyState === WebSocket.OPEN && formCallIdRef.current) {
        ws.send(
          JSON.stringify({
            type: 'FunctionCallResponse',
            id: formCallIdRef.current,
            name: 'request_lead_form',
            content: `Usuario completó el formulario. Datos: nombre=${lead.name}, email=${lead.email}, necesita=${lead.need}. Confirmá brevemente al usuario usando su nombre.`,
          }),
        )
        formCallIdRef.current = null
      }
    },
    [],
  )

  const cancelLeadForm = useCallback(() => {
    setShowLeadForm(false)
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN && formCallIdRef.current) {
      ws.send(
        JSON.stringify({
          type: 'FunctionCallResponse',
          id: formCallIdRef.current,
          name: 'request_lead_form',
          content:
            'El usuario cerró el formulario sin completarlo. Seguí la conversación naturalmente sin presionar — quizás necesite más info antes de dar sus datos.',
        }),
      )
      formCallIdRef.current = null
    }
  }, [])

  return {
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
  }
}
