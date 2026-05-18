import { Link } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import footerLogo from '../assets/footer-logo85 1.png'

const MENU_ITEMS = [
  { label: 'Servicios', to: '/services' },
  { label: 'Proyectos', to: '/proyectos' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' },
]

export const Navbar = () => {
  const [open, setOpen] = useState(false)

  // Lock scroll cuando el menú mobile está abierto
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className='w-full absolute top-0 left-0 right-0 z-50'>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className='relative z-50 flex items-center justify-between px-6 md:px-16 py-6 md:py-8'
      >
        {/* Logo */}
        <Link to='/' className='flex items-center group' onClick={() => setOpen(false)}>
          <img
            src={footerLogo}
            alt='Quimera'
            className={`h-9 md:h-10 transition-[filter] duration-300 ${
              open ? 'brightness-0' : ''
            }`}
          />
        </Link>

        {/* Menu desktop */}
        <div className='hidden md:flex items-center gap-12'>
          {MENU_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className='text-white text-lg font-medium hover:text-[#83C400] transition-colors cursor-pointer'
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Hamburger mobile */}
        <button
          onClick={() => setOpen(!open)}
          className={`md:hidden w-11 h-11 flex items-center justify-center transition-colors cursor-pointer ${
            open ? 'text-black' : 'text-white'
          }`}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          <AnimatePresence mode='wait' initial={false}>
            {open ? (
              <motion.span
                key='close'
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <X className='w-7 h-7' strokeWidth={2.5} />
              </motion.span>
            ) : (
              <motion.span
                key='menu'
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Menu className='w-7 h-7' strokeWidth={2.5} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </motion.nav>

      {/* Overlay mobile full-screen — verde Quimera */}
      <AnimatePresence>
        {open && (
          <motion.div
            key='mobile-menu'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className='fixed inset-0 z-40 bg-[#83C400] md:hidden flex flex-col'
          >
            {/* Spacer arriba para no chocar con el header */}
            <div className='h-24'></div>

            {/* Menu items */}
            <nav className='flex-1 flex flex-col justify-center px-8'>
              {MENU_ITEMS.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{
                    delay: 0.15 + i * 0.08,
                    duration: 0.55,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className='border-b border-black/15 last:border-b-0'
                >
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className='text-black title uppercase tracking-tight leading-none block py-6 hover:opacity-60 transition-opacity'
                    style={{ fontSize: 'clamp(2.5rem, 13vw, 5rem)' }}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            {/* Footer info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.55, duration: 0.4 }}
              className='px-8 pb-10 flex flex-col gap-3'
            >
              <a
                href='mailto:hola@quimera.com'
                className='text-black/80 hover:text-black text-sm font-medium transition-colors'
              >
                hola@quimera.com
              </a>
              <div className='flex items-center justify-between text-black/60 text-[10px] uppercase tracking-[0.3em]'>
                <span>Bolivia · LATAM</span>
                <span>2026 · Quimera</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
