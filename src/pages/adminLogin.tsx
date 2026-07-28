import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router'
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react'
import { login, setToken, isLoggedIn } from '../lib/blogApi'

export const AdminLoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Si ya hay sesión, saltar directo al panel.
  useEffect(() => {
    if (isLoggedIn()) navigate('/admin', { replace: true })
  }, [navigate])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token } = await login(email.trim(), password)
      setToken(token)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <title>Acceso admin | Quimera Group</title>
      <meta name='robots' content='noindex, nofollow' />

      <div className='min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center px-6 relative overflow-hidden'>
        {/* Glows */}
        <div className='absolute top-[10%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none'></div>
        <div className='absolute bottom-[5%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none'></div>

        <div className='relative w-full max-w-md'>
          <div className='flex flex-col items-center gap-3 mb-10 text-center'>
            <div className='flex items-center gap-3'>
              <span className='w-2 h-2 rounded-full bg-[#83C400] animate-pulse'></span>
              <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Panel de administración</span>
            </div>
            <h1 className='title uppercase leading-[0.9] text-white' style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>
              Quimera<span className='text-[#83C400]'>.</span>Admin
            </h1>
            <p className='text-white/50 text-sm'>Ingresá para gestionar el blog.</p>
          </div>

          <form
            onSubmit={onSubmit}
            className='flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/2 p-7 md:p-8'
          >
            <label className='flex flex-col gap-2'>
              <span className='text-white/60 text-xs uppercase tracking-[0.2em]'>Email</span>
              <div className='flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 focus-within:border-[#83C400]/50 transition-colors'>
                <Mail className='w-4 h-4 text-white/40 shrink-0' />
                <input
                  type='email'
                  required
                  autoComplete='username'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='admin@groupquimera.com'
                  className='bg-transparent outline-none w-full text-sm placeholder:text-white/30'
                />
              </div>
            </label>

            <label className='flex flex-col gap-2'>
              <span className='text-white/60 text-xs uppercase tracking-[0.2em]'>Contraseña</span>
              <div className='flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 focus-within:border-[#83C400]/50 transition-colors'>
                <Lock className='w-4 h-4 text-white/40 shrink-0' />
                <input
                  type='password'
                  required
                  autoComplete='current-password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder='••••••••'
                  className='bg-transparent outline-none w-full text-sm placeholder:text-white/30'
                />
              </div>
            </label>

            {error && (
              <p className='text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-2.5'>
                {error}
              </p>
            )}

            <button
              type='submit'
              disabled={loading}
              className='group mt-2 inline-flex items-center justify-center gap-3 bg-[#83C400] hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed text-black font-semibold py-3.5 rounded-full transition-colors text-sm'
            >
              {loading ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' /> Ingresando…
                </>
              ) : (
                <>
                  Ingresar
                  <ArrowRight className='w-4 h-4 transition-transform group-hover:translate-x-1' strokeWidth={2.5} />
                </>
              )}
            </button>
          </form>

          <Link
            to='/'
            className='mt-6 block text-center text-white/40 hover:text-white/70 text-sm transition-colors'
          >
            ← Volver al sitio
          </Link>
        </div>
      </div>
    </>
  )
}
