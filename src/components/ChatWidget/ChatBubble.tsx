import { Mic, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

interface ChatBubbleProps {
  onClick: () => void
}

export const ChatBubble = ({ onClick }: ChatBubbleProps) => {
  const location = useLocation()

  // En vez de un booleano, se guarda EN QUÉ PÁGINA se ganó el teaser. Así el
  // reset al cambiar de ruta sale solo: el path guardado deja de coincidir con
  // el actual y showTeaser pasa a false sin que nadie tenga que apagarlo. Antes
  // el efecto hacía setShowTeaser(false) de entrada, lo que provoca un render
  // extra en cascada en cada navegación (react-hooks/set-state-in-effect).
  const [teaserPath, setTeaserPath] = useState<string | null>(null)
  const showTeaser = teaserPath === location.pathname

  // Re-trigger el teaser cada vez que cambie la página
  useEffect(() => {
    const timer = setTimeout(() => setTeaserPath(location.pathname), 4000)
    return () => clearTimeout(timer)
  }, [location.pathname])

  const dismissTeaser = (e: React.MouseEvent) => {
    e.stopPropagation()
    setTeaserPath(null)
  }

  const handleClick = () => {
    setTeaserPath(null)
    onClick()
  }

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ delay: 1.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className='fixed bottom-8 right-8 z-50'
    >
      {/* Teaser bubble */}
      <AnimatePresence>
        {showTeaser && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1, y: [0, -4, 0] }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            transition={{
              opacity: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              x: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className='hidden md:block absolute right-full bottom-1 mr-4 w-60 bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 pr-7 shadow-2xl shadow-black/50'
          >
            <button
              onClick={dismissTeaser}
              className='absolute top-2 right-2 text-white/40 hover:text-white w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors cursor-pointer'
              aria-label='Cerrar'
            >
              <X className='w-3.5 h-3.5' />
            </button>
            <p className='text-white text-sm leading-relaxed font-medium'>
              ¿<span className='text-[#83C400]'>Hablamos</span> un minuto?
            </p>
            <p className='text-white/40 text-[10px] uppercase tracking-[0.2em] mt-1.5'>
              Sin formularios, sin esperas
            </p>

            {/* Tail pointing right */}
            <span className='absolute right-0 bottom-6 translate-x-full w-0 h-0 border-y-[7px] border-y-transparent border-l-8 border-l-[#0a0a0a]'></span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bubble button */}
      <motion.button
        onClick={handleClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.92 }}
        className='relative group cursor-pointer block'
        aria-label='Hablá con Quimera'
      >
        {/* Pulse rings */}
        <span className='absolute inset-0 rounded-full bg-[#83C400]/40 animate-ping'></span>
        <span
          className='absolute inset-0 rounded-full bg-[#83C400]/25 animate-ping'
          style={{ animationDelay: '0.7s', animationDuration: '2.2s' }}
        ></span>

        {/* Main button */}
        <span className='relative flex items-center justify-center w-16 h-16 rounded-full bg-[#83C400] text-black shadow-2xl shadow-[#83C400]/40 group-hover:shadow-[#83C400]/60 transition-shadow'>
          <Mic className='w-6 h-6' strokeWidth={2.5} />
        </span>
      </motion.button>
    </motion.div>
  )
}
