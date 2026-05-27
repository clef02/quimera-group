import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  CalendarDays,
  Check,
  X,
} from 'lucide-react'

/**
 * Selector de día y hora para agendar la llamada.
 * El paso del wizard muestra un botón; al tocarlo se abre un modal con el
 * calendario a la izquierda y los horarios a la derecha (estilo Calendly).
 * Trae los turnos libres del backend (GET /bookings/availability) y, al
 * elegir uno, devuelve el slotStart (ISO) mediante onChange.
 */

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ??
  'http://localhost:3001') as string

const LA_PAZ = 'America/La_Paz'
const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const MAX_MONTHS_AHEAD = 3

// Scrollbar fino y discreto para la lista de horarios.
const SCROLLBAR =
  '[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.18)_transparent] ' +
  '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent ' +
  '[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15'

const pad = (n: number) => String(n).padStart(2, '0')
/** Fecha de hoy en Bolivia, como 'YYYY-MM-DD'. */
const todayStr = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: LA_PAZ })

/** Formatea un slotStart ISO a algo legible en hora de Bolivia. */
const formatSlot = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat('es-BO', {
        timeZone: LA_PAZ,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date(iso))
    : ''

interface Slot {
  start: string
  label: string
}

interface SchedulePickerProps {
  value: string
  onChange: (slotStart: string) => void
}

export const SchedulePicker = ({ value, onChange }: SchedulePickerProps) => {
  const [open, setOpen] = useState(false)

  const today = todayStr()
  const curYear = Number(today.slice(0, 4))
  const curMonth = Number(today.slice(5, 7)) - 1

  const [viewYear, setViewYear] = useState(
    value ? Number(value.slice(0, 4)) : curYear,
  )
  const [viewMonth, setViewMonth] = useState(
    value ? Number(value.slice(5, 7)) - 1 : curMonth,
  )
  const [selectedDay, setSelectedDay] = useState(value ? value.slice(0, 10) : '')
  const [slots, setSlots] = useState<Slot[]>([])
  // Si ya hay un turno elegido, el efecto va a cargar sus horarios al montar.
  const [loading, setLoading] = useState(Boolean(value))
  const [error, setError] = useState('')

  // Trae los horarios libres cada vez que cambia el día elegido. El reset de
  // loading/slots/error se hace en pickDay (no acá) para no encadenar renders.
  useEffect(() => {
    if (!selectedDay) return
    let cancelled = false
    void fetch(`${BACKEND_URL}/bookings/availability?date=${selectedDay}`)
      .then((r) => {
        if (!r.ok) throw new Error('bad response')
        return r.json() as Promise<{ slots?: Slot[] }>
      })
      .then((data) => {
        if (!cancelled) setSlots(data.slots ?? [])
      })
      .catch(() => {
        if (!cancelled) {
          setError('No se pudieron cargar los horarios. Reintentá.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedDay])

  // Modal abierto: bloquea el scroll del fondo y cierra con la tecla Escape.
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const monthsAhead = (viewYear - curYear) * 12 + (viewMonth - curMonth)
  const canGoPrev = monthsAhead > 0
  const canGoNext = monthsAhead < MAX_MONTHS_AHEAD

  const changeMonth = (delta: number) => {
    let m = viewMonth + delta
    let y = viewYear
    if (m < 0) {
      m = 11
      y -= 1
    }
    if (m > 11) {
      m = 0
      y += 1
    }
    setViewYear(y)
    setViewMonth(m)
  }

  const pickDay = (dayStr: string) => {
    if (dayStr === selectedDay) return
    setSelectedDay(dayStr)
    setSlots([])
    setError('')
    setLoading(true)
    // Si había un turno elegido de otro día, lo limpiamos.
    if (value && value.slice(0, 10) !== dayStr) onChange('')
  }

  // Grilla del mes — la semana arranca el lunes.
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay() // 0 = domingo
  const leadingBlanks = (firstWeekday + 6) % 7
  const blankCells = Array.from(Array(leadingBlanks).keys())
  const dayCells = Array.from(Array(daysInMonth).keys()).map((i) => i + 1)

  const isDisabledDay = (dayStr: string) => {
    if (dayStr < today) return true
    const wd = new Date(`${dayStr}T12:00:00`).getDay()
    return wd === 0 || wd === 6 // Sin fines de semana.
  }

  return (
    <>
      {/* Botón que abre el calendario */}
      {value ? (
        <button
          type='button'
          onClick={() => setOpen(true)}
          className='w-full rounded-xl border border-[#83C400] bg-[#83C400]/10 px-4 py-4 flex items-center justify-between gap-3 text-left transition-colors'
        >
          <span className='flex items-center gap-3 min-w-0'>
            <span className='w-9 h-9 rounded-full bg-[#83C400] flex items-center justify-center shrink-0'>
              <Check className='w-4 h-4 text-black' strokeWidth={2.5} />
            </span>
            <span className='flex flex-col min-w-0'>
              <span className='text-white text-sm font-medium first-letter:uppercase truncate'>
                {formatSlot(value)}
              </span>
              <span className='text-white/40 text-xs'>Hora de Bolivia</span>
            </span>
          </span>
          <span className='text-[#83C400] text-xs font-semibold shrink-0'>
            Cambiar
          </span>
        </button>
      ) : (
        <button
          type='button'
          onClick={() => setOpen(true)}
          className='w-full rounded-xl border border-white/10 bg-white/2 hover:border-[#83C400]/40 px-4 py-4 flex items-center gap-3 text-left transition-colors'
        >
          <span className='w-9 h-9 rounded-full bg-[#83C400]/10 border border-[#83C400]/30 flex items-center justify-center shrink-0'>
            <CalendarDays className='w-4 h-4 text-[#83C400]' />
          </span>
          <span className='text-white text-sm font-medium flex-1'>
            Elegir día y horario
          </span>
          <ChevronRight className='w-4 h-4 text-white/40' />
        </button>
      )}

      {/* Modal con el calendario */}
      {open &&
        createPortal(
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='fixed inset-0 z-200 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className='bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-2xl h-150 max-h-[90vh] flex flex-col overflow-hidden'
            >
              {/* Header */}
              <div className='flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0'>
                <h4 className='text-white title text-lg uppercase tracking-wide'>
                  Elegí día y hora
                </h4>
                <button
                  type='button'
                  onClick={() => setOpen(false)}
                  aria-label='Cerrar'
                  className='w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors'
                >
                  <X className='w-4 h-4' />
                </button>
              </div>

              {/* Cuerpo: calendario (izquierda) + horarios (derecha) */}
              <div className='flex-1 min-h-0 flex flex-col md:flex-row'>
                {/* Calendario */}
                <div className='shrink-0 md:w-[320px] p-5 border-b md:border-b-0 md:border-r border-white/10'>
                  <div className='flex items-center justify-between mb-3'>
                    <button
                      type='button'
                      onClick={() => changeMonth(-1)}
                      disabled={!canGoPrev}
                      aria-label='Mes anterior'
                      className='w-8 h-8 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-25 disabled:hover:bg-transparent'
                    >
                      <ChevronLeft className='w-4 h-4' />
                    </button>
                    <span className='text-white text-sm font-medium'>
                      {MONTHS[viewMonth]} {viewYear}
                    </span>
                    <button
                      type='button'
                      onClick={() => changeMonth(1)}
                      disabled={!canGoNext}
                      aria-label='Mes siguiente'
                      className='w-8 h-8 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-25 disabled:hover:bg-transparent'
                    >
                      <ChevronRight className='w-4 h-4' />
                    </button>
                  </div>

                  <div className='grid grid-cols-7 gap-1 mb-1'>
                    {WEEKDAYS.map((w) => (
                      <span
                        key={w}
                        className='text-center text-[10px] text-white/35 uppercase tracking-wider py-1'
                      >
                        {w}
                      </span>
                    ))}
                  </div>

                  <div className='grid grid-cols-7 gap-1'>
                    {blankCells.map((i) => (
                      <span key={`blank-${i}`} />
                    ))}
                    {dayCells.map((d) => {
                      const dayStr = `${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`
                      const disabled = isDisabledDay(dayStr)
                      const selected = dayStr === selectedDay
                      return (
                        <button
                          key={dayStr}
                          type='button'
                          disabled={disabled}
                          onClick={() => pickDay(dayStr)}
                          className={`h-9 rounded-lg text-sm transition-colors ${
                            selected
                              ? 'bg-[#83C400] text-black font-semibold'
                              : disabled
                                ? 'text-white/15 cursor-not-allowed'
                                : 'text-white hover:bg-white/10'
                          }`}
                        >
                          {d}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Horarios — columna derecha con su propio scroll */}
                <div className='flex-1 min-h-0 flex flex-col p-5'>
                  <span className='text-white/50 text-[11px] tracking-[0.2em] uppercase shrink-0 mb-3'>
                    {selectedDay ? 'Horarios disponibles' : 'Horarios'}
                  </span>

                  <div
                    className={`flex-1 min-h-0 overflow-y-auto pr-1 ${SCROLLBAR}`}
                  >
                    {!selectedDay && (
                      <div className='h-full flex items-center justify-center'>
                        <p className='text-white/35 text-sm text-center px-4'>
                          Elegí un día en el calendario para ver los horarios.
                        </p>
                      </div>
                    )}

                    {selectedDay && loading && (
                      <div className='flex items-center gap-2 text-white/40 text-sm py-3'>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Buscando horarios libres...
                      </div>
                    )}

                    {selectedDay && !loading && error && (
                      <p className='text-red-400 text-xs py-2'>{error}</p>
                    )}

                    {selectedDay && !loading && !error && slots.length === 0 && (
                      <p className='text-white/40 text-sm py-2'>
                        No hay horarios disponibles ese día. Probá con otro.
                      </p>
                    )}

                    {selectedDay && !loading && !error && slots.length > 0 && (
                      <div className='grid grid-cols-2 gap-2'>
                        {slots.map((s) => {
                          const selected = s.start === value
                          return (
                            <button
                              key={s.start}
                              type='button'
                              onClick={() => onChange(s.start)}
                              className={`py-2.5 rounded-lg border text-sm transition-colors ${
                                selected
                                  ? 'border-[#83C400] bg-[#83C400] text-black font-semibold'
                                  : 'border-white/10 bg-white/2 text-white hover:border-[#83C400]/40'
                              }`}
                            >
                              {s.label}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className='flex items-center justify-between gap-3 px-5 py-4 border-t border-white/10 shrink-0'>
                <span className='text-white/45 text-xs first-letter:uppercase truncate'>
                  {value ? formatSlot(value) : 'Sin horario elegido'}
                </span>
                <button
                  type='button'
                  disabled={!value}
                  onClick={() => setOpen(false)}
                  className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white text-black font-semibold py-2.5 px-5 rounded-full text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0'
                >
                  <Check className='w-4 h-4' strokeWidth={2.5} />
                  Confirmar
                </button>
              </div>
            </motion.div>
          </motion.div>,
          document.body,
        )}
    </>
  )
}
