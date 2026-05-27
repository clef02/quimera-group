import { Link, useRouteError } from 'react-router'
import { motion } from 'motion/react'
import { ArrowUpRight, Home, MessageCircle } from 'lucide-react'
import { Navbar } from '../components/nav'
import { FooterHome } from '../components/footerHome'
import { PageMeta } from '../components/PageMeta'
import quimeraizImg from '../assets/quimeraiz.png'

const SECTIONS = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios', to: '/servicios' },
  { label: 'Proyectos', to: '/proyectos' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' },
]

/**
 * Página 404 con branding Quimera.
 * Sirve tanto como ruta catch-all (path '*') como errorElement
 * del router — reemplaza el error crudo de React Router.
 */
export const NotFoundPage = () => {
  // useRouteError no rompe si la página se usa como ruta normal: devuelve undefined.
  useRouteError()

  return (
    <>
      <PageMeta
        title='Página no encontrada | Quimera Group'
        description='La página que buscás no existe. Volvé al inicio o explorá nuestros servicios, proyectos y formas de contacto.'
        path='/404'
      />
      <Navbar />
      <div className='bg-[#050505] text-white grain relative overflow-x-clip min-h-screen flex flex-col'>
        <div className='absolute top-[10%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute top-[40%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>

        <section className='relative flex-1 px-6 md:px-12 lg:px-16 pt-32 md:pt-40 pb-24 flex flex-col justify-center'>
          <div className='grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center max-w-7xl w-full mx-auto'>
            <motion.div
              className='flex flex-col gap-8'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className='flex items-center gap-3'>
                <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
                <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>
                  Error 404 · Ruta no encontrada
                </span>
              </div>

              <h1
                className='title uppercase leading-[0.85] text-white'
                style={{ fontSize: 'clamp(3rem, 9vw, 9rem)' }}
              >
                Esta página<br />
                <span className='text-[#83C400]'>no existe</span>.
              </h1>

              <p className='text-white/70 text-base md:text-lg leading-relaxed max-w-xl'>
                Puede que el link esté roto, que la página haya sido movida o que
                hayas escrito la URL con un pequeño desliz. Volvé al inicio o usá
                alguno de los accesos rápidos.
              </p>

              <div className='flex flex-wrap items-center gap-4 mt-2'>
                <Link
                  to='/'
                  className='group inline-flex items-center gap-3 bg-[#83C400] hover:bg-white text-black font-semibold py-3.5 pl-6 pr-2 rounded-full transition-colors text-sm'
                >
                  <Home className='w-4 h-4' strokeWidth={2.5} />
                  <span>Volver al inicio</span>
                  <span className='w-9 h-9 bg-black group-hover:bg-[#83C400] rounded-full flex items-center justify-center transition-colors'>
                    <ArrowUpRight
                      className='w-4 h-4 text-[#83C400] group-hover:text-black transition-colors'
                      strokeWidth={2.5}
                    />
                  </span>
                </Link>

                <Link
                  to='/contacto'
                  className='inline-flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium px-5 py-3 rounded-full border border-white/15 hover:border-[#83C400]/50 transition-colors'
                >
                  <MessageCircle className='w-4 h-4' />
                  Contactanos
                </Link>
              </div>

              <div className='flex flex-col gap-3 pt-8 border-t border-white/10 mt-4'>
                <span className='text-white/40 text-[11px] tracking-[0.3em] uppercase'>
                  O ir a una sección
                </span>
                <div className='flex flex-wrap gap-x-6 gap-y-2'>
                  {SECTIONS.map((s) => (
                    <Link
                      key={s.to}
                      to={s.to}
                      className='text-white/70 hover:text-[#83C400] text-sm transition-colors'
                    >
                      {s.label}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div
              className='hidden lg:flex justify-center items-center'
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <img
                src={quimeraizImg}
                alt='Quimera'
                className='w-full h-auto max-h-[70vh] object-contain drop-shadow-[0_0_100px_rgba(131,196,0,0.25)]'
              />
            </motion.div>
          </div>
        </section>

        <FooterHome />
      </div>
    </>
  )
}
