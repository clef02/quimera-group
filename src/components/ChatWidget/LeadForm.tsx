import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'

export interface LeadFormData {
  name: string
  email: string
  company?: string
  phone?: string
  need: string
}

interface LeadFormProps {
  onSubmit: (data: LeadFormData) => void
  onCancel: () => void
}

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-3.5 py-2.5 text-white text-sm placeholder:text-white/25 outline-none focus:border-[#83C400]/60 transition-colors'

export const LeadForm = ({ onSubmit, onCancel }: LeadFormProps) => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  const [need, setNeed] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (name.trim().length < 2) errs.name = 'Mínimo 2 caracteres'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Email inválido'
    if (need.trim().length < 5) errs.need = 'Contanos un poco más'

    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSubmitting(true)
    onSubmit({
      name: name.trim(),
      email: email.trim(),
      company: company.trim() || undefined,
      phone: phone.trim() || undefined,
      need: need.trim(),
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className='flex-1 flex flex-col px-6 py-5 overflow-hidden'
    >
      <div className='shrink-0 flex flex-col gap-1 mb-4'>
        <h3 className='text-white text-lg title uppercase tracking-wider'>Tus datos</h3>
        <p className='text-white/40 text-[11px] uppercase tracking-[0.2em]'>
          El equipo te contacta en menos de 24h
        </p>
      </div>

      <form onSubmit={handleSubmit} className='flex-1 flex flex-col gap-3 overflow-y-auto pr-1'>
        <label className='flex flex-col gap-1'>
          <span className='text-white/50 text-[10px] uppercase tracking-[0.15em] font-medium'>
            Nombre completo <span className='text-[#83C400]'>*</span>
          </span>
          <input
            type='text'
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder='Juan Pérez'
            className={inputClass}
          />
          {errors.name && <span className='text-red-400 text-[11px]'>{errors.name}</span>}
        </label>

        <label className='flex flex-col gap-1'>
          <span className='text-white/50 text-[10px] uppercase tracking-[0.15em] font-medium'>
            Email <span className='text-[#83C400]'>*</span>
          </span>
          <input
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='juan@empresa.com'
            className={inputClass}
          />
          {errors.email && <span className='text-red-400 text-[11px]'>{errors.email}</span>}
        </label>

        <div className='grid grid-cols-2 gap-3'>
          <label className='flex flex-col gap-1'>
            <span className='text-white/50 text-[10px] uppercase tracking-[0.15em] font-medium'>
              Empresa
            </span>
            <input
              type='text'
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder='Atlas'
              className={inputClass}
            />
          </label>
          <label className='flex flex-col gap-1'>
            <span className='text-white/50 text-[10px] uppercase tracking-[0.15em] font-medium'>
              Teléfono
            </span>
            <input
              type='tel'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder='+591 7...'
              className={inputClass}
            />
          </label>
        </div>

        <label className='flex flex-col gap-1 flex-1 min-h-0'>
          <span className='text-white/50 text-[10px] uppercase tracking-[0.15em] font-medium'>
            ¿Qué necesitás? <span className='text-[#83C400]'>*</span>
          </span>
          <textarea
            value={need}
            onChange={(e) => setNeed(e.target.value)}
            placeholder='Una landing, campañas en Meta, automatización de WhatsApp...'
            rows={3}
            className={`${inputClass} resize-none`}
          />
          {errors.need && <span className='text-red-400 text-[11px]'>{errors.need}</span>}
        </label>

        <div className='shrink-0 flex gap-2 mt-1'>
          <button
            type='button'
            onClick={onCancel}
            disabled={submitting}
            className='flex-1 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium cursor-pointer disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={submitting}
            className='flex-[2] flex items-center justify-center gap-2 py-3 rounded-xl bg-[#83C400] text-black font-semibold text-sm hover:bg-white transition-colors cursor-pointer disabled:opacity-50'
          >
            <span>{submitting ? 'Enviando...' : 'Enviar'}</span>
            <Send className='w-4 h-4' strokeWidth={2.5} />
          </button>
        </div>
      </form>
    </motion.div>
  )
}
