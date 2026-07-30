import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValue } from 'motion/react'
import { BACKEND_URL, voiceWsUrl } from '../lib/backendUrl'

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

/** Tool que el agente pide ejecutar. */
export interface VoiceFunctionCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

interface UseVoiceAgentOptions {
  /** Ruta actual del visitante — el backend la usa para el contexto de página */
  page?: string
  /**
   * Payload del mensaje init. Por defecto `{type:'init', page}` (bot público).
   * El copiloto del panel manda `{type:'init', mode:'admin', token}`.
   */
  initPayload?: Record<string, unknown>
  /**
   * Ejecuta una tool del agente y devuelve el texto con el resultado, que se
   * le responde automáticamente por FunctionCallResponse. Si no se define,
   * solo se maneja `request_lead_form` (el bot público).
   */
  onFunctionCall?: (call: VoiceFunctionCall) => Promise<string>
}

const SAMPLE_RATE = 24000

// La URL del relay (ws/wss) sale de src/lib/backendUrl.ts. El navegador ya NO
// se conecta directo a Deepgram: el relay del backend (/voice/stream) inyecta
// todas las keys server-side.

export const useVoiceAgent = ({
  page = '/',
  initPayload,
  onFunctionCall,
}: UseVoiceAgentOptions = {}) => {
  const [state, setState] = useState<AgentState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [capturedLead, setCapturedLead] = useState<CapturedLead | null>(null)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const transcriptIdRef = useRef(0)
  const formCallIdRef = useRef<string | null>(null)

  // En refs para que `start` no se recree y para leer siempre la última versión.
  const initPayloadRef = useRef(initPayload)
  const onFunctionCallRef = useRef(onFunctionCall)
  useEffect(() => {
    initPayloadRef.current = initPayload
  }, [initPayload])
  useEffect(() => {
    onFunctionCallRef.current = onFunctionCall
  }, [onFunctionCall])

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

      setTranscript([])
      setCapturedLead(null)
      setShowLeadForm(false)
      transcriptIdRef.current = 0
      formCallIdRef.current = null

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

      const ws = new WebSocket(voiceWsUrl())
      ws.binaryType = 'arraybuffer'
      wsRef.current = ws

      ws.onopen = () => {
        // El backend (relay) arma el Settings de Deepgram con las keys
        // server-side. Acá solo le decimos qué agente queremos: el bot público
        // (con su página) o el copiloto del panel (con el token admin).
        ws.send(JSON.stringify(initPayloadRef.current ?? { type: 'init', page }))

        const source = audioCtx.createMediaStreamSource(stream)
        sourceRef.current = source

        const processor = audioCtx.createScriptProcessor(4096, 1, 1)
        processorRef.current = processor

        // Noise gate: si el RMS del buffer está por debajo del umbral consideramos
        // que es ruido de fondo (no voz) y mandamos silencio a Deepgram. Sin esto,
        // el AGC del navegador amplifica ruido ambiente hasta parecer voz y el
        // endpointing nunca dispara, dejando el bot escuchando para siempre.
        const NOISE_GATE_THRESHOLD = 0.02 // RMS — empíricamente: voz típica ~0.05-0.2
        const GATE_HANGOVER_MS = 350 // mantener el gate abierto este tiempo tras detectar voz
        let gateOpenUntil = 0

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return
          const input = e.inputBuffer.getChannelData(0)

          // Calculamos RMS para decidir si abrir el gate
          let sumSq = 0
          for (let i = 0; i < input.length; i++) sumSq += input[i] * input[i]
          const rms = Math.sqrt(sumSq / input.length)

          const now = performance.now()
          if (rms > NOISE_GATE_THRESHOLD) {
            gateOpenUntil = now + GATE_HANGOVER_MS
          }
          const gateOpen = now < gateOpenUntil

          const pcm16 = new Int16Array(input.length)
          if (gateOpen) {
            for (let i = 0; i < input.length; i++) {
              const s = Math.max(-1, Math.min(1, input[i]))
              pcm16[i] = s < 0 ? s * 32768 : s * 32767
            }
          }
          // si el gate está cerrado, pcm16 queda en ceros (silencio puro)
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
              // Solo pasamos a 'connected' si veníamos de 'speaking'.
              // Si el usuario ya empezó a hablar (state='listening'), NO pisamos
              // — sino el auto-recover en ChatPanel cree que está trabado y resetea.
              setState((prev) => (prev === 'speaking' || prev === 'thinking' ? 'connected' : prev))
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
                  continue
                }

                // Resto de tools (copiloto del panel): las ejecuta el consumidor
                // y respondemos automáticamente con el resultado.
                const handler = onFunctionCallRef.current
                if (!handler) continue

                let args: Record<string, unknown> = {}
                try {
                  args =
                    typeof call.arguments === 'string'
                      ? (JSON.parse(call.arguments || '{}') as Record<string, unknown>)
                      : ((call.arguments ?? {}) as Record<string, unknown>)
                } catch {
                  args = {}
                }

                void (async () => {
                  let content: string
                  try {
                    content = await handler({ id: call.id, name: call.name, arguments: args })
                  } catch (e) {
                    content = `Error ejecutando ${call.name}: ${
                      e instanceof Error ? e.message : 'desconocido'
                    }`
                  }
                  const sock = wsRef.current
                  if (sock && sock.readyState === WebSocket.OPEN) {
                    sock.send(
                      JSON.stringify({
                        type: 'FunctionCallResponse',
                        id: call.id,
                        name: call.name,
                        content,
                      }),
                    )
                  }
                })()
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
        setError('Error de conexión con el servidor de voz')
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
    // userLevel/botLevel son MotionValues: useMotionValue devuelve siempre la
    // misma instancia, igual que un ref. Listarlas no re-crea el callback, pero
    // el linter no puede saber que son estables. Se declaran igual que en el
    // cleanup de la línea 170, para no dejar el hook con deps a medias.
  }, [page, playPCM, cleanup, userLevel, botLevel])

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

      fetch(`${BACKEND_URL}/leads`, {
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
