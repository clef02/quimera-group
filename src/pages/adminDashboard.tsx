import {
  useCallback, useEffect, useRef, useState,
  type ChangeEvent, type FormEvent, type Dispatch, type SetStateAction,
} from 'react'
import { useNavigate, Link } from 'react-router'
import { ArticleBody } from '../components/ArticleBody'
import { AdminVoiceAssistant } from '../components/AdminVoiceAssistant'
import {
  Plus, Pencil, Trash2, Eye, EyeOff, LogOut, ArrowLeft, ImagePlus, Loader2,
  Star, ExternalLink, Save, X, LayoutGrid, Newspaper, Globe, Search, ChevronRight,
  Inbox, Mail, Phone, Calendar, MessageSquare, FileText, ChevronDown,
  FolderOpen, Video, CalendarClock, Clock, Settings,
  BarChart3, TrendingUp, TrendingDown, Users, MousePointerClick, Target,
} from 'lucide-react'
import {
  checkSession, clearToken, adminListPosts, adminGetPost, adminCreatePost,
  adminUpdatePost, adminDeletePost, adminUploadImage, resolveImage,
  adminListLeads, adminUpdateLead, adminDeleteLead,
  adminListProjects, adminCreateProject, adminUpdateProject, adminDeleteProject, adminUploadMedia,
  adminGetConfig, adminUpdateConfig, adminGetAnalytics,
  type AdminPost, type UpsertPost, type Lead, type LeadStatus,
  type ApiProject, type UpsertProject, type ProjectLink, type AnalyticsOverview,
} from '../lib/blogApi'
import type { BlogFaq } from '../data/blog'
import type { SiteConfig } from '../lib/siteConfig'

// Copiloto de voz del panel: apagado por defecto. Para reactivarlo, poné
// VITE_ENABLE_ADMIN_VOICE=true en el .env.local del front. Toda la lógica
// (componente, hook, agente admin en el backend) sigue intacta.
const ADMIN_VOICE_ENABLED = import.meta.env.VITE_ENABLE_ADMIN_VOICE === 'true'

const CATEGORIES = ['Tendencias', 'Tips de Marketing', 'Casos de Éxito']

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

type Section = 'overview' | 'analytics' | 'articles' | 'leads' | 'projects' | 'agenda' | 'settings'

interface FormState {
  id?: string
  title: string
  slug: string
  category: string
  excerpt: string
  image: string
  readTime: string
  featured: boolean
  published: boolean
  titleTag: string
  metaDescription: string
  lead: string
  body: string
  cta: string
  faqs: BlogFaq[]
}

const emptyForm = (): FormState => ({
  title: '', slug: '', category: 'Tendencias', excerpt: '', image: '',
  readTime: '', featured: false, published: true, titleTag: '',
  metaDescription: '', lead: '', body: '', cta: '', faqs: [],
})

const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Ocurrió un error')

const matchSearch = (p: AdminPost, q: string) => {
  const s = q.trim().toLowerCase()
  if (!s) return true
  return p.title.toLowerCase().includes(s) || p.category.toLowerCase().includes(s)
}

export const AdminDashboardPage = () => {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [posts, setPosts] = useState<AdminPost[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [section, setSection] = useState<Section>('overview')
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<FormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    const [p, l] = await Promise.all([
      adminListPosts(),
      adminListLeads().catch(() => [] as Lead[]),
    ])
    setPosts(p)
    setLeads(l)
  }, [])

  // Solo los leads (para el polling del badge — más liviano que recargar todo).
  const refreshLeads = useCallback(async () => {
    try {
      setLeads(await adminListLeads())
    } catch {
      /* silencioso: se reintenta en el próximo ciclo */
    }
  }, [])

  // Verifica sesión y carga los posts. Sin sesión → login.
  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        await checkSession()
        if (!alive) return
        setReady(true)
      } catch {
        navigate('/admin/login', { replace: true })
        return
      }
      try {
        await load()
      } catch (e) {
        if (alive) setError(errMsg(e))
      }
    })()
    return () => { alive = false }
  }, [navigate, load])

  // Refresca los leads cada 60s → el badge de "nuevos" se mantiene al día
  // sin recargar la página.
  useEffect(() => {
    if (!ready) return
    const id = window.setInterval(() => void refreshLeads(), 60_000)
    return () => window.clearInterval(id)
  }, [ready, refreshLeads])

  const newLeadsCount = leads.filter((l) => l.status === 'nuevo').length

  const flash = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 2500)
  }

  const logout = () => {
    clearToken()
    navigate('/admin/login', { replace: true })
  }

  const startNew = () => {
    setForm(emptyForm())
    setError('')
    setSection('articles')
    setView('editor')
  }

  const startEdit = async (id: string) => {
    setError('')
    try {
      const p = await adminGetPost(id)
      setForm({
        id: p.id, title: p.title, slug: p.slug, category: p.category,
        excerpt: p.excerpt, image: p.image, readTime: p.readTime,
        featured: !!p.featured, published: p.published, titleTag: p.titleTag,
        metaDescription: p.metaDescription, lead: p.lead, body: p.body,
        cta: p.cta, faqs: p.faqs ?? [],
      })
      setSection('articles')
      setView('editor')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const remove = async (p: AdminPost) => {
    if (!window.confirm(`¿Eliminar "${p.title}"? Esta acción no se puede deshacer.`)) return
    try {
      await adminDeletePost(p.id)
      await load()
      flash('Artículo eliminado')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const togglePublish = async (p: AdminPost) => {
    try {
      await adminUpdatePost(p.id, { published: !p.published })
      await load()
      flash(p.published ? 'Pasado a borrador' : 'Publicado')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const updateLead = async (id: string, data: { status?: string; notes?: string }) => {
    try {
      const updated = await adminUpdateLead(id, data)
      setLeads((ls) => ls.map((l) => (l.id === id ? updated : l)))
      if (data.status) flash('Estado actualizado')
      else flash('Notas guardadas')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const removeLead = async (l: Lead) => {
    if (!window.confirm(`¿Eliminar el lead de "${l.name || l.email}"? Esta acción no se puede deshacer.`)) return
    try {
      await adminDeleteLead(l.id)
      setLeads((ls) => ls.filter((x) => x.id !== l.id))
      flash('Lead eliminado')
    } catch (e) {
      setError(errMsg(e))
    }
  }

  const onUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { url } = await adminUploadImage(file)
      setForm((f) => ({ ...f, image: url }))
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const addFaq = () => set('faqs', [...form.faqs, { q: '', a: '' }])
  const updateFaq = (i: number, key: keyof BlogFaq, value: string) =>
    set('faqs', form.faqs.map((f, idx) => (idx === i ? { ...f, [key]: value } : f)))
  const removeFaq = (i: number) => set('faqs', form.faqs.filter((_, idx) => idx !== i))

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (form.title.trim().length < 3) {
      setError('El título es obligatorio (mínimo 3 caracteres)')
      return
    }
    setSaving(true)
    setError('')
    const payload: UpsertPost = {
      slug: form.slug.trim() || undefined,
      title: form.title,
      category: form.category,
      excerpt: form.excerpt,
      image: form.image,
      readTime: form.readTime,
      featured: form.featured,
      published: form.published,
      titleTag: form.titleTag,
      metaDescription: form.metaDescription,
      lead: form.lead,
      body: form.body,
      cta: form.cta,
      faqs: form.faqs.filter((f) => f.q.trim() && f.a.trim()),
    }
    try {
      if (form.id) await adminUpdatePost(form.id, payload)
      else await adminCreatePost(payload)
      await load()
      setView('list')
      flash(form.id ? 'Cambios guardados' : 'Artículo creado')
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  if (!ready) {
    return (
      <div className='min-h-screen bg-[#050505] text-white flex items-center justify-center'>
        <Loader2 className='w-6 h-6 animate-spin text-[#83C400]' />
      </div>
    )
  }

  const inEditor = section === 'articles' && view === 'editor'

  return (
    <>
      <title>Panel del blog | Quimera Group</title>
      <meta name='robots' content='noindex, nofollow' />

      <div className='min-h-screen bg-[#050505] text-white flex'>
        <Sidebar
          section={section}
          badges={{ leads: newLeadsCount }}
          onSection={(s) => { setSection(s); setView('list'); setError('') }}
          onLogout={logout}
        />

        <div className='flex-1 min-w-0 flex flex-col'>
          <Topbar section={section} search={search} setSearch={setSearch} onNew={startNew} />

          <main className='flex-1 px-5 md:px-8 lg:px-10 py-6 md:py-8'>
            {notice && (
              <div className='mb-6 text-[#83C400] text-sm bg-[#83C400]/10 border border-[#83C400]/25 rounded-xl px-4 py-2.5'>
                {notice}
              </div>
            )}
            {error && (
              <div className='mb-6 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-2.5 flex items-start justify-between gap-3'>
                <span>{error}</span>
                <button onClick={() => setError('')} aria-label='Cerrar aviso'><X className='w-4 h-4' /></button>
              </div>
            )}

            {section === 'overview' && (
              <Overview
                posts={posts}
                leads={leads}
                search={search}
                onEdit={startEdit}
                onNew={startNew}
                onSeeAll={() => setSection('articles')}
                onSeeLeads={() => setSection('leads')}
                onSeeAgenda={() => setSection('agenda')}
                onSeeAnalytics={() => setSection('analytics')}
              />
            )}

            {section === 'analytics' && <AnalyticsView />}

            {section === 'leads' && (
              <LeadsView
                leads={leads}
                search={search}
                onUpdate={updateLead}
                onDelete={removeLead}
              />
            )}

            {section === 'agenda' && <AgendaView leads={leads} search={search} />}

            {section === 'projects' && (
              <ProjectsSection search={search} flash={flash} onError={setError} />
            )}

            {section === 'settings' && (
              <SettingsSection flash={flash} onError={setError} />
            )}

            {section === 'articles' && !inEditor && (
              <ArticlesList
                posts={posts.filter((p) => matchSearch(p, search))}
                total={posts.length}
                onNew={startNew}
                onEdit={startEdit}
                onDelete={remove}
                onTogglePublish={togglePublish}
              />
            )}

            {inEditor && (
              <EditorView
                form={form}
                set={set}
                onSubmit={save}
                onCancel={() => { setView('list'); setError('') }}
                onUpload={onUpload}
                uploading={uploading}
                saving={saving}
                addFaq={addFaq}
                updateFaq={updateFaq}
                removeFaq={removeFaq}
              />
            )}
          </main>
        </div>

        {/* Copiloto de voz — saluda al entrar y ejecuta acciones del panel.
            Apagado por defecto (ADMIN_VOICE_ENABLED). */}
        {ADMIN_VOICE_ENABLED && (
          <AdminVoiceAssistant
            posts={posts}
            leads={leads}
            onNavigate={setSection}
            onPostCreated={load}
          />
        )}
      </div>
    </>
  )
}

// ---------- Sidebar (rail de íconos) ----------

const NAV: { id: Section; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Resumen', icon: LayoutGrid },
  { id: 'analytics', label: 'Analítica', icon: BarChart3 },
  { id: 'leads', label: 'Leads', icon: Inbox },
  { id: 'agenda', label: 'Agenda', icon: CalendarClock },
  { id: 'articles', label: 'Artículos', icon: Newspaper },
  { id: 'projects', label: 'Proyectos', icon: FolderOpen },
  { id: 'settings', label: 'Configuración', icon: Settings },
]

interface SidebarProps {
  section: Section
  /** Contadores de notificación por sección (ej. leads nuevos). */
  badges?: Partial<Record<Section, number>>
  onSection: (s: Section) => void
  onLogout: () => void
}

/** Etiqueta flotante que aparece a la derecha del ícono al pasar el mouse. */
const RailTip = ({ children }: { children: string }) => (
  <span className='pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1a1a1a] border border-white/10 px-2.5 py-1.5 text-xs text-white opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50 shadow-xl shadow-black/40'>
    {children}
  </span>
)

const Sidebar = ({ section, badges, onSection, onLogout }: SidebarProps) => (
  <aside className='sticky top-0 h-screen w-16 md:w-20 shrink-0 z-30 border-r border-white/10 bg-[#0a0a0a] flex flex-col items-center py-5'>
    {/* Logo Quimera — el isotipo de la marca */}
    <Link
      to='/'
      aria-label='Ir al sitio'
      className='group relative w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center hover:border-[#83C400]/50 hover:bg-[#83C400]/10 transition-colors'
    >
      <img src='/favicon-quimera-w.png' alt='Quimera' className='w-9 h-9 object-contain' />
      <RailTip>Ir al sitio</RailTip>
    </Link>

    <div className='w-8 h-px bg-white/10 my-5' />

    <nav className='flex flex-col items-center gap-1.5 flex-1'>
      {NAV.map((item) => {
        const Icon = item.icon
        const active = section === item.id
        const badge = badges?.[item.id] ?? 0
        return (
          <button
            key={item.id}
            onClick={() => onSection(item.id)}
            aria-label={badge > 0 ? `${item.label} (${badge} nuevos)` : item.label}
            aria-current={active ? 'page' : undefined}
            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              active ? 'bg-[#83C400] text-black' : 'text-white/45 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className='w-5 h-5' strokeWidth={active ? 2.4 : 2} />
            {badge > 0 && (
              <span className='absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0a0a0a]'>
                {badge > 9 ? '9+' : badge}
              </span>
            )}
            <RailTip>{item.label}</RailTip>
          </button>
        )
      })}

      <div className='w-8 h-px bg-white/10 my-2' />

      <a
        href='/blog'
        target='_blank'
        rel='noreferrer'
        aria-label='Ver el blog'
        className='group relative w-12 h-12 rounded-xl flex items-center justify-center text-white/45 hover:text-white hover:bg-white/5 transition-colors'
      >
        <Globe className='w-5 h-5' />
        <RailTip>Ver el blog</RailTip>
      </a>
    </nav>

    <button
      onClick={onLogout}
      aria-label='Cerrar sesión'
      className='group relative w-12 h-12 rounded-xl flex items-center justify-center text-white/45 hover:text-red-400 hover:bg-red-400/10 transition-colors'
    >
      <LogOut className='w-5 h-5' />
      <RailTip>Salir</RailTip>
    </button>
  </aside>
)

// ---------- Topbar ----------

/** Copy del header según la sección activa — el panel ya no es solo del blog. */
const SECTION_META: Record<Section, { subtitle: string; search: string }> = {
  overview: { subtitle: 'Este es el estado de tu negocio hoy', search: 'Buscar…' },
  analytics: { subtitle: 'Tráfico y conversiones del sitio', search: 'Buscar…' },
  leads: { subtitle: 'Leads y solicitudes que entraron por el sitio', search: 'Buscar lead…' },
  agenda: { subtitle: 'Tus llamadas agendadas', search: 'Buscar llamada…' },
  articles: { subtitle: 'Gestioná los artículos del blog', search: 'Buscar artículo…' },
  projects: { subtitle: 'Gestioná el portfolio de proyectos', search: 'Buscar proyecto…' },
  settings: { subtitle: 'Datos de contacto y redes del sitio', search: 'Buscar…' },
}

interface TopbarProps {
  section: Section
  search: string
  setSearch: (s: string) => void
  onNew: () => void
}

const Topbar = ({ section, search, setSearch, onNew }: TopbarProps) => {
  const meta = SECTION_META[section]
  return (
    <header className='sticky top-0 z-20 bg-[#050505]/85 backdrop-blur-md border-b border-white/10 px-5 md:px-8 lg:px-10 py-4 flex items-center justify-between gap-4'>
      <div>
        <h1 className='title uppercase text-xl md:text-2xl leading-none'>
          Hola, Quimera <span className='text-[#83C400]'>👋</span>
        </h1>
        <p className='text-white/40 text-xs md:text-sm mt-1'>{meta.subtitle}</p>
      </div>

      <div className='flex items-center gap-3'>
        <div className='hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 focus-within:border-[#83C400]/40 transition-colors'>
          <Search className='w-4 h-4 text-white/40 shrink-0' />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={meta.search}
            className='bg-transparent outline-none text-sm w-36 md:w-52 placeholder:text-white/30'
          />
        </div>
        {/* El CTA solo aparece donde tiene sentido crear algo desde el header.
            En Proyectos, la propia sección tiene su botón "Nuevo proyecto". */}
        {section === 'articles' && (
          <button
            onClick={onNew}
            className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white text-black font-semibold rounded-full px-4 md:px-5 py-2.5 text-sm transition-colors shrink-0'
          >
            <Plus className='w-4 h-4' strokeWidth={2.5} />
            <span className='hidden sm:inline'>Nuevo artículo</span><span className='sm:hidden'>Nuevo</span>
          </button>
        )}
      </div>
    </header>
  )
}

// ---------- Vista Resumen (bento) ----------

/** Anillo de progreso: proporción publicados vs borradores, con el total al centro. */
const Donut = ({ published, drafts }: { published: number; drafts: number }) => {
  const total = published + drafts
  const r = 46
  const c = 2 * Math.PI * r
  const dash = total ? (published / total) * c : 0
  return (
    <div className='relative w-40 h-40 md:w-52 md:h-52 shrink-0'>
      <svg viewBox='0 0 120 120' className='w-full h-full -rotate-90'>
        <circle cx='60' cy='60' r={r} fill='none' stroke='rgba(255,255,255,0.08)' strokeWidth='9' />
        {total > 0 && (
          <circle
            cx='60' cy='60' r={r} fill='none' stroke='#83C400' strokeWidth='9' strokeLinecap='round'
            strokeDasharray={`${dash} ${c - dash}`}
          />
        )}
      </svg>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <span className='title text-5xl md:text-6xl leading-none'>{total}</span>
        <span className='text-white/40 text-[11px] uppercase tracking-widest mt-1'>art.</span>
      </div>
    </div>
  )
}

const StatRow = ({ dot, label, value }: { dot: string; label: string; value: number }) => (
  <div className='flex items-center gap-2.5'>
    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot}`}></span>
    <span className='text-white/60 text-sm flex-1 truncate'>{label}</span>
    <span className='title text-lg leading-none'>{value}</span>
  </div>
)

interface OverviewProps {
  posts: AdminPost[]
  leads: Lead[]
  search: string
  onEdit: (id: string) => void
  onNew: () => void
  onSeeAll: () => void
  onSeeLeads: () => void
  onSeeAgenda: () => void
  onSeeAnalytics: () => void
}

const Overview = ({ posts, leads, search, onEdit, onNew, onSeeAll, onSeeLeads, onSeeAgenda, onSeeAnalytics }: OverviewProps) => {
  const total = posts.length
  const published = posts.filter((p) => p.published).length
  const drafts = total - published
  const leadsNew = leads.filter((l) => l.status === 'nuevo').length
  const upcomingCalls = leads.filter(
    (l) => l.scheduledAt && new Date(l.scheduledAt).getTime() >= new Date().getTime(),
  ).length

  // Distribución por categoría
  const catMap = new Map<string, number>()
  posts.forEach((p) => catMap.set(p.category, (catMap.get(p.category) ?? 0) + 1))
  const cats = [...catMap.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
  const maxCat = Math.max(1, ...cats.map((c) => c.count))

  // Calendario del mes actual con días que tienen publicaciones
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const today = now.getDate()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7 // lunes primero
  const postDays = new Set<number>()
  posts.forEach((p) => {
    if (!p.published) return
    const d = new Date(`${p.isoDate}T00:00:00`)
    if (d.getFullYear() === year && d.getMonth() === month) postDays.add(d.getDate())
  })

  const recent = posts.filter((p) => matchSearch(p, search)).slice(0, 4)
  const featuredCount = posts.filter((p) => p.featured).length
  const lastPost = posts.find((p) => p.published)
  const thisMonthCount = posts.filter((p) => {
    if (!p.published) return false
    const d = new Date(`${p.isoDate}T00:00:00`)
    return d.getFullYear() === year && d.getMonth() === month
  }).length
  const recentLeads = leads.slice(0, 4)

  // Visitas de los últimos 14 días — conecta el Resumen con la vista Analítica.
  // Best-effort: si falla (backend caído), el KPI se queda en 0 sin romper nada.
  const [views14, setViews14] = useState<number | null>(null)
  useEffect(() => {
    let alive = true
    adminGetAnalytics(14)
      .then((d) => { if (alive) setViews14(d.totals.views) })
      .catch(() => { /* silencioso */ })
    return () => { alive = false }
  }, [])

  return (
    <div className='flex flex-col gap-4 md:gap-5'>
      {/* KPIs rápidos */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'>
        <Kpi label='Leads nuevos' value={leadsNew} icon={Inbox} accent onClick={onSeeLeads} />
        <Kpi label='Visitas 14d' value={views14 ?? 0} icon={BarChart3} onClick={onSeeAnalytics} />
        <Kpi label='Próximas llamadas' value={upcomingCalls} icon={CalendarClock} onClick={onSeeAgenda} />
        <Kpi label='Artículos' value={total} icon={Newspaper} onClick={onSeeAll} />
      </div>

      {/* Bento */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5'>
      {/* Estado del blog */}
      <section className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7 relative overflow-hidden flex flex-col'>
        <div className='pointer-events-none absolute -left-12 -bottom-12 w-48 h-48 bg-[#83C400]/12 rounded-full blur-[80px]'></div>
        <div className='flex items-start justify-between relative z-10'>
          <div>
            <h2 className='title uppercase text-lg md:text-xl leading-none'>Estado del blog</h2>
            <p className='text-white/40 text-xs mt-1.5'>Tu contenido de un vistazo</p>
          </div>
          <button
            onClick={onNew}
            aria-label='Nuevo artículo'
            className='w-9 h-9 shrink-0 rounded-full bg-[#131313] border border-white/10 flex items-center justify-center text-[#83C400] hover:bg-[#83C400] hover:text-black transition-colors'
          >
            <Plus className='w-4 h-4' strokeWidth={2.5} />
          </button>
        </div>

        {/* Donut + desglose — centrado, crece para llenar el alto */}
        <div className='relative z-10 flex-1 flex items-center justify-center gap-6 md:gap-7 py-5'>
          <Donut published={published} drafts={drafts} />
          <div className='flex flex-col gap-3.5 min-w-0'>
            <StatRow dot='bg-[#83C400]' label='Publicados' value={published} />
            <StatRow dot='bg-white/25' label='Borradores' value={drafts} />
            <StatRow dot='bg-amber-300' label='Destacados' value={featuredCount} />
            <StatRow dot='bg-teal-300' label='Este mes' value={thisMonthCount} />
          </div>
        </div>

        {/* Última publicación — al pie, con miniatura + título (clickeable) */}
        {lastPost && (
          <button
            onClick={() => onEdit(lastPost.id)}
            className='group relative z-10 flex items-center gap-3 pt-4 border-t border-white/10 text-left w-full'
          >
            <div className='w-11 h-11 rounded-xl overflow-hidden bg-black/40 shrink-0'>
              {lastPost.image
                ? <img src={resolveImage(lastPost.image)} alt='' className='w-full h-full object-cover' />
                : <div className='w-full h-full flex items-center justify-center text-white/20'><ImagePlus className='w-4 h-4' /></div>}
            </div>
            <div className='min-w-0 flex-1'>
              <span className='block text-white/35 text-[10px] uppercase tracking-widest'>Última publicación</span>
              <h3 className='text-white/85 text-sm truncate group-hover:text-[#83C400] transition-colors'>{lastPost.title}</h3>
            </div>
            <span className='text-white/45 text-xs shrink-0'>{lastPost.date}</span>
          </button>
        )}
      </section>

      {/* Calendario de publicaciones */}
      <section className='rounded-3xl border border-white/10 bg-[#0e0e0e] p-6 md:p-7'>
        <div className='flex items-center justify-between mb-5'>
          <h2 className='title uppercase text-lg leading-none'>Publicaciones</h2>
          <span className='text-white/50 text-xs'>{MESES[month]} {year}</span>
        </div>
        <div className='grid grid-cols-7 gap-1 text-center'>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
            <span key={i} className='text-white/30 text-[10px] py-1'>{d}</span>
          ))}
          {Array.from({ length: offset }).map((_, i) => <span key={`e${i}`}></span>)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const isToday = day === today
            const hasPost = postDays.has(day)
            return (
              <div
                key={day}
                className={`aspect-square flex items-center justify-center rounded-full text-xs transition-colors ${
                  isToday
                    ? 'bg-[#83C400] text-black font-semibold'
                    : hasPost
                      ? 'ring-1 ring-[#83C400]/60 text-white'
                      : 'text-white/50'
                }`}
              >
                {day}
              </div>
            )
          })}
        </div>
        <div className='flex items-center gap-4 mt-5 pt-4 border-t border-white/10'>
          <Legend color='bg-[#83C400]' label='Hoy' />
          <Legend color='ring-1 ring-[#83C400]/60' label='Con publicación' />
        </div>
      </section>

      {/* Por categoría */}
      <section className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7'>
        <h2 className='title uppercase text-lg leading-none'>Por categoría</h2>
        <p className='text-white/40 text-xs mt-1.5 mb-5'>Distribución de artículos</p>
        {cats.length === 0 ? (
          <p className='text-white/30 text-sm py-6'>Sin artículos todavía.</p>
        ) : (
          <div className='flex flex-col gap-4'>
            {cats.map((c) => (
              <div key={c.name}>
                <div className='flex items-center justify-between text-sm mb-1.5'>
                  <span className='text-white/70 truncate'>{c.name}</span>
                  <span className='text-white/45 shrink-0 ml-2'>{c.count}</span>
                </div>
                <div className='h-2 rounded-full bg-white/[0.07] overflow-hidden'>
                  <div className='h-full bg-[#83C400] rounded-full transition-all' style={{ width: `${(c.count / maxCat) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Últimos artículos */}
      <section className='lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7'>
        <div className='flex items-center justify-between mb-5'>
          <h2 className='title uppercase text-lg leading-none'>Últimos artículos</h2>
          <button onClick={onSeeAll} className='inline-flex items-center gap-1 text-[#83C400] hover:text-white text-sm font-medium transition-colors'>
            Ver todos <ChevronRight className='w-4 h-4' />
          </button>
        </div>

        {recent.length === 0 ? (
          <p className='text-white/30 text-sm py-10 text-center'>No hay artículos que coincidan.</p>
        ) : (
          <div className='flex flex-col gap-2'>
            {recent.map((p) => (
              <button
                key={p.id}
                onClick={() => onEdit(p.id)}
                className='group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 p-3 text-left transition-colors'
              >
                <div className='w-14 h-14 rounded-xl overflow-hidden bg-black/40 shrink-0'>
                  {p.image
                    ? <img src={resolveImage(p.image)} alt='' className='w-full h-full object-cover' />
                    : <div className='w-full h-full flex items-center justify-center text-white/20'><ImagePlus className='w-4 h-4' /></div>}
                </div>
                <div className='min-w-0 flex-1'>
                  <h3 className='text-white text-sm font-semibold truncate'>{p.title}</h3>
                  <span className='text-white/40 text-xs'>{p.category} · {p.date}</span>
                </div>
                <span className={`text-[10px] uppercase tracking-widest rounded-full px-2.5 py-0.5 border shrink-0 ${
                  p.published
                    ? 'text-[#83C400] bg-[#83C400]/10 border-[#83C400]/25'
                    : 'text-white/50 bg-white/5 border-white/15'
                }`}>
                  {p.published ? 'Publicado' : 'Borrador'}
                </span>
                <Pencil className='w-4 h-4 text-white/30 group-hover:text-[#83C400] transition-colors shrink-0' />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Últimos leads */}
      <section className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7'>
        <div className='flex items-center justify-between mb-5'>
          <h2 className='title uppercase text-lg leading-none'>Últimos leads</h2>
          <button onClick={onSeeLeads} className='inline-flex items-center gap-1 text-[#83C400] hover:text-white text-sm font-medium transition-colors'>
            Ver todos <ChevronRight className='w-4 h-4' />
          </button>
        </div>

        {recentLeads.length === 0 ? (
          <p className='text-white/30 text-sm py-10 text-center'>Todavía no entraron leads.</p>
        ) : (
          <div className='flex flex-col gap-2'>
            {recentLeads.map((l) => {
              const st = LEAD_STATUS_META[l.status as LeadStatus] ?? LEAD_STATUS_META.nuevo
              return (
                <button
                  key={l.id}
                  onClick={onSeeLeads}
                  className='group flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 p-3 text-left transition-colors'
                >
                  <div className='w-9 h-9 rounded-full bg-[#83C400]/10 border border-[#83C400]/20 flex items-center justify-center text-[#83C400] shrink-0'>
                    <Inbox className='w-4 h-4' />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <h3 className='text-white text-sm font-medium truncate'>{l.name || l.email}</h3>
                    <span className='text-white/40 text-xs'>{l.createdAt ? fmtDate(l.createdAt) : ''}</span>
                  </div>
                  <span className={`text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 border shrink-0 ${st.cls}`}>
                    {st.label}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>
      </div>
    </div>
  )
}

const Kpi = ({ label, value, icon: Icon, accent = false, onClick }: {
  label: string; value: number; icon: typeof Inbox; accent?: boolean; onClick?: () => void
}) => (
  <button
    onClick={onClick}
    className={`text-left rounded-3xl border p-5 md:p-6 transition-colors ${
      accent
        ? 'border-[#83C400]/30 bg-[#83C400]/[0.07] hover:bg-[#83C400]/10'
        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.05]'
    }`}
  >
    <div className='flex items-center justify-between'>
      <span className='text-white/50 text-xs uppercase tracking-[0.15em]'>{label}</span>
      <Icon className={`w-4 h-4 ${accent ? 'text-[#83C400]' : 'text-white/40'}`} />
    </div>
    <span className='title text-3xl md:text-4xl leading-none mt-3 block'>{value}</span>
  </button>
)

const Legend = ({ color, label }: { color: string; label: string }) => (
  <div className='flex items-center gap-2'>
    <span className={`w-3 h-3 rounded-full ${color}`}></span>
    <span className='text-white/50 text-xs'>{label}</span>
  </div>
)

// ---------- Vista Analítica ----------

const PERIODS = [
  { label: '7 días', days: 7 },
  { label: '14 días', days: 14 },
  { label: '30 días', days: 30 },
]

const fmtNum = (n: number) => n.toLocaleString('es')

/** '/' → Inicio; el resto se muestra tal cual (ya es legible). */
const prettyPath = (path: string) => (path === '/' ? 'Inicio' : path)

/** 'YYYY-MM-DD' → 'DD/MM' para el eje del gráfico. */
const shortDay = (iso: string) => {
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

const deltaPct = (cur: number, prev: number): number | null => {
  if (prev === 0) return cur > 0 ? 100 : null
  return Math.round(((cur - prev) / prev) * 100)
}

/** Flecha + porcentaje de cambio contra el período anterior. */
const Delta = ({ cur, prev }: { cur: number; prev: number }) => {
  const d = deltaPct(cur, prev)
  if (d === null) return null
  const up = d >= 0
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${up ? 'text-[#83C400]' : 'text-red-400'}`}>
      {up ? <TrendingUp className='w-3.5 h-3.5' /> : <TrendingDown className='w-3.5 h-3.5' />}
      {up ? '+' : ''}{d}%
    </span>
  )
}

const AnalyticsKpi = ({ label, value, icon: Icon, accent = false, delta }: {
  label: string
  value: string
  icon: typeof Inbox
  accent?: boolean
  delta?: { cur: number; prev: number }
}) => (
  <div
    className={`rounded-3xl border p-5 md:p-6 ${
      accent ? 'border-[#83C400]/30 bg-[#83C400]/[0.07]' : 'border-white/10 bg-white/[0.03]'
    }`}
  >
    <div className='flex items-center justify-between'>
      <span className='text-white/50 text-xs uppercase tracking-[0.15em]'>{label}</span>
      <Icon className={`w-4 h-4 ${accent ? 'text-[#83C400]' : 'text-white/40'}`} />
    </div>
    <div className='flex items-end justify-between gap-2 mt-3'>
      <span className='title text-3xl md:text-4xl leading-none'>{value}</span>
      {delta && <Delta cur={delta.cur} prev={delta.prev} />}
    </div>
  </div>
)

/** Gráfico de barras del tráfico diario (visitas). Tooltip nativo por barra. */
const TrafficChart = ({ series }: { series: AnalyticsOverview['series'] }) => {
  const max = Math.max(1, ...series.map((p) => p.views))
  const showEvery = Math.max(1, Math.ceil(series.length / 7))
  const totalViews = series.reduce((a, p) => a + p.views, 0)

  return (
    <section className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7'>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h2 className='title uppercase text-lg leading-none'>Tráfico diario</h2>
          <p className='text-white/40 text-xs mt-1.5'>Visitas por día en el período</p>
        </div>
        <span className='text-white/50 text-xs'>{fmtNum(totalViews)} visitas</span>
      </div>

      <div className='flex items-end gap-1 md:gap-1.5 h-44 md:h-52'>
        {series.map((p, i) => {
          const last = i === series.length - 1
          const h = (p.views / max) * 100
          return (
            <div key={p.date} className='flex-1 h-full flex items-end min-w-0'>
              <div
                title={`${shortDay(p.date)} · ${p.views} visitas · ${p.visitors} visitantes`}
                className={`w-full rounded-t-md transition-colors ${
                  last ? 'bg-[#83C400]' : 'bg-[#83C400]/35 hover:bg-[#83C400]/60'
                }`}
                style={{ height: `${Math.max(h, p.views > 0 ? 4 : 1.5)}%` }}
              />
            </div>
          )
        })}
      </div>

      {/* Eje X — solo algunas fechas para no saturar */}
      <div className='flex gap-1 md:gap-1.5 mt-2'>
        {series.map((p, i) => (
          <span key={p.date} className='flex-1 text-center text-white/30 text-[9px] md:text-[10px] truncate'>
            {i % showEvery === 0 || i === series.length - 1 ? shortDay(p.date) : ''}
          </span>
        ))}
      </div>
    </section>
  )
}

/** Lista con barras proporcionales — reutilizada para páginas y referentes. */
const TopList = ({ title, subtitle, empty, items, render }: {
  title: string
  subtitle: string
  empty: string
  items: { label: string; count: number }[]
  render?: (label: string) => React.ReactNode
}) => {
  const max = Math.max(1, ...items.map((i) => i.count))
  return (
    <section className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-7'>
      <h2 className='title uppercase text-lg leading-none'>{title}</h2>
      <p className='text-white/40 text-xs mt-1.5 mb-5'>{subtitle}</p>
      {items.length === 0 ? (
        <p className='text-white/30 text-sm py-6'>{empty}</p>
      ) : (
        <div className='flex flex-col gap-4'>
          {items.map((it) => (
            <div key={it.label}>
              <div className='flex items-center justify-between text-sm mb-1.5 gap-2'>
                <span className='text-white/70 truncate'>{render ? render(it.label) : it.label}</span>
                <span className='text-white/45 shrink-0'>{fmtNum(it.count)}</span>
              </div>
              <div className='h-2 rounded-full bg-white/[0.07] overflow-hidden'>
                <div className='h-full bg-[#83C400] rounded-full transition-all' style={{ width: `${(it.count / max) * 100}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const AnalyticsView = () => {
  const [days, setDays] = useState(14)
  const [data, setData] = useState<AnalyticsOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const d = await adminGetAnalytics(days)
        if (alive) { setData(d); setErr('') }
      } catch (e) {
        if (alive) setErr(errMsg(e))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [days])

  const pickPeriod = (d: number) => {
    if (d === days) return
    setLoading(true)
    setDays(d)
  }

  const t = data?.totals
  const noData = !!data && t !== undefined && t.views === 0

  return (
    <div className='flex flex-col gap-4 md:gap-5'>
      {/* Selector de período */}
      <div className='flex items-center justify-between gap-3 flex-wrap'>
        <p className='text-white/40 text-xs md:text-sm'>
          {data ? `Últimos ${data.days} días` : 'Cargando…'}
        </p>
        <div className='inline-flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1'>
          {PERIODS.map((p) => (
            <button
              key={p.days}
              onClick={() => pickPeriod(p.days)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                days === p.days ? 'bg-[#83C400] text-black' : 'text-white/55 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {err && (
        <div className='text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-2xl px-4 py-3'>
          {err}
        </div>
      )}

      {loading && !data ? (
        <div className='flex items-center justify-center py-24'>
          <Loader2 className='w-6 h-6 animate-spin text-[#83C400]' />
        </div>
      ) : data && t ? (
        <div className={`flex flex-col gap-4 md:gap-5 transition-opacity ${loading ? 'opacity-50' : ''}`}>
          {/* KPIs */}
          <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'>
            <AnalyticsKpi label='Visitas' value={fmtNum(t.views)} icon={Eye} accent delta={{ cur: t.views, prev: t.prevViews }} />
            <AnalyticsKpi label='Visitantes' value={fmtNum(t.visitors)} icon={Users} delta={{ cur: t.visitors, prev: t.prevVisitors }} />
            <AnalyticsKpi label='Conversiones' value={fmtNum(t.conversions)} icon={MousePointerClick} delta={{ cur: t.conversions, prev: t.prevConversions }} />
            <AnalyticsKpi label='Tasa conv.' value={`${t.conversionRate}%`} icon={Target} />
          </div>

          {noData ? (
            <div className='rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center'>
              <BarChart3 className='w-8 h-8 text-white/25 mx-auto mb-3' />
              <p className='text-white/60 text-sm'>Todavía no hay visitas registradas en este período.</p>
              <p className='text-white/35 text-xs mt-1.5'>
                El seguimiento se activa solo al navegar el sitio. En cuanto entren visitas, las vas a ver acá.
              </p>
            </div>
          ) : (
            <>
              <TrafficChart series={data.series} />

              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5'>
                <TopList
                  title='Páginas más vistas'
                  subtitle='Dónde pasa el tráfico'
                  empty='Sin datos todavía.'
                  items={data.topPages.map((p) => ({ label: p.path, count: p.count }))}
                  render={(label) => (
                    <span className='inline-flex items-center gap-1.5'>
                      <FileText className='w-3.5 h-3.5 text-white/30 shrink-0' />
                      {prettyPath(label)}
                    </span>
                  )}
                />
                <TopList
                  title='De dónde vienen'
                  subtitle='Referentes de las visitas'
                  empty='Sin datos todavía.'
                  items={data.topReferrers}
                  render={(label) => (
                    <span className='inline-flex items-center gap-1.5'>
                      <Globe className='w-3.5 h-3.5 text-white/30 shrink-0' />
                      {label}
                    </span>
                  )}
                />
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}

// ---------- Vista Artículos (lista) ----------

interface ArticlesListProps {
  posts: AdminPost[]
  total: number
  onNew: () => void
  onEdit: (id: string) => void
  onDelete: (p: AdminPost) => void
  onTogglePublish: (p: AdminPost) => void
}

const ArticlesList = ({ posts, total, onNew, onEdit, onDelete, onTogglePublish }: ArticlesListProps) => (
  <>
    <div className='flex items-center justify-between gap-4 mb-6'>
      <div>
        <h2 className='title uppercase leading-none' style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
          Artículos<span className='text-[#83C400]'>.</span>
        </h2>
        <p className='text-white/40 text-sm mt-1.5'>{total} en total · gestioná el blog desde acá</p>
      </div>
      <button
        onClick={onNew}
        className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white text-black font-semibold rounded-full px-5 py-3 text-sm transition-colors shrink-0'
      >
        <Plus className='w-4 h-4' strokeWidth={2.5} /> Nuevo artículo
      </button>
    </div>

    {posts.length === 0 ? (
      <p className='text-white/40 text-center py-24 border border-dashed border-white/10 rounded-3xl'>
        No hay artículos para mostrar.
      </p>
    ) : (
      <div className='flex flex-col gap-3'>
        {posts.map((p) => (
          <div
            key={p.id}
            className='flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3 md:p-4 hover:border-white/20 transition-colors'
          >
            <div className='w-20 h-16 md:w-28 md:h-20 rounded-xl overflow-hidden bg-black/40 shrink-0'>
              {p.image ? (
                <img src={resolveImage(p.image)} alt={p.title} className='w-full h-full object-cover' />
              ) : (
                <div className='w-full h-full flex items-center justify-center text-white/20'>
                  <ImagePlus className='w-5 h-5' />
                </div>
              )}
            </div>

            <div className='min-w-0 flex-1'>
              <div className='flex items-center gap-2 flex-wrap'>
                <span className='text-[#83C400] text-[10px] uppercase tracking-widest bg-[#83C400]/10 border border-[#83C400]/25 rounded-full px-2.5 py-0.5'>
                  {p.category}
                </span>
                {p.featured && (
                  <span className='inline-flex items-center gap-1 text-amber-300 text-[10px] uppercase tracking-widest bg-amber-300/10 border border-amber-300/25 rounded-full px-2.5 py-0.5'>
                    <Star className='w-3 h-3' /> Destacado
                  </span>
                )}
                <span className={`text-[10px] uppercase tracking-widest rounded-full px-2.5 py-0.5 border ${
                  p.published
                    ? 'text-[#83C400] bg-[#83C400]/10 border-[#83C400]/25'
                    : 'text-white/50 bg-white/5 border-white/15'
                }`}>
                  {p.published ? 'Publicado' : 'Borrador'}
                </span>
              </div>
              <h3 className='text-white font-semibold leading-snug mt-1.5 truncate'>{p.title}</h3>
              <span className='text-white/35 text-xs'>{p.readTime} · {p.date} · /{p.slug}</span>
            </div>

            <div className='flex items-center gap-1 shrink-0'>
              <a
                href={`/blog/${p.slug}`}
                target='_blank'
                rel='noreferrer'
                title='Ver en el sitio'
                className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors'
              >
                <ExternalLink className='w-4 h-4' />
              </a>
              <button
                onClick={() => onTogglePublish(p)}
                title={p.published ? 'Pasar a borrador' : 'Publicar'}
                className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors'
              >
                {p.published ? <EyeOff className='w-4 h-4' /> : <Eye className='w-4 h-4' />}
              </button>
              <button
                onClick={() => onEdit(p.id)}
                title='Editar'
                className='w-9 h-9 rounded-lg flex items-center justify-center text-white/60 hover:text-[#83C400] hover:bg-[#83C400]/10 transition-colors'
              >
                <Pencil className='w-4 h-4' />
              </button>
              <button
                onClick={() => onDelete(p)}
                title='Eliminar'
                className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors'
              >
                <Trash2 className='w-4 h-4' />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </>
)

// ---------- Vista Leads (CRM) ----------

const LEAD_STATUS_META: Record<LeadStatus, { label: string; cls: string }> = {
  nuevo: { label: 'Nuevo', cls: 'text-[#83C400] bg-[#83C400]/10 border-[#83C400]/25' },
  contactado: { label: 'Contactado', cls: 'text-sky-300 bg-sky-300/10 border-sky-300/25' },
  cliente: { label: 'Cliente', cls: 'text-emerald-300 bg-emerald-300/10 border-emerald-300/25' },
  perdido: { label: 'Perdido', cls: 'text-white/45 bg-white/5 border-white/15' },
}
const LEAD_STATUS_ORDER: LeadStatus[] = ['nuevo', 'contactado', 'cliente', 'perdido']

const SOURCE_META: Record<string, { label: string; icon: typeof MessageSquare }> = {
  chat: { label: 'Chatbot', icon: MessageSquare },
  form: { label: 'Formulario', icon: FileText },
  booking: { label: 'Llamada agendada', icon: Calendar },
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

interface LeadsViewProps {
  leads: Lead[]
  search: string
  onUpdate: (id: string, data: { status?: string; notes?: string }) => void
  onDelete: (l: Lead) => void
}

const LeadsView = ({ leads, search, onUpdate, onDelete }: LeadsViewProps) => {
  const [filter, setFilter] = useState<'todos' | LeadStatus>('todos')
  const [openId, setOpenId] = useState<string | null>(null)

  const counts = LEAD_STATUS_ORDER.reduce((acc, s) => {
    acc[s] = leads.filter((l) => l.status === s).length
    return acc
  }, {} as Record<LeadStatus, number>)

  const q = search.trim().toLowerCase()
  const filtered = leads.filter((l) => {
    if (filter !== 'todos' && l.status !== filter) return false
    if (!q) return true
    return (
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.business.toLowerCase().includes(q)
    )
  })

  const tabs: { id: 'todos' | LeadStatus; label: string; count: number }[] = [
    { id: 'todos', label: 'Todos', count: leads.length },
    ...LEAD_STATUS_ORDER.map((s) => ({ id: s, label: LEAD_STATUS_META[s].label, count: counts[s] })),
  ]

  return (
    <>
      <div className='mb-6'>
        <h2 className='title uppercase leading-none' style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
          Leads<span className='text-[#83C400]'>.</span>
        </h2>
        <p className='text-white/40 text-sm mt-1.5'>
          {leads.length} en total · del chatbot, el formulario y las llamadas agendadas
        </p>
      </div>

      <div className='flex flex-wrap gap-2 mb-6'>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`px-4 py-2 rounded-full text-sm transition-colors ${
              filter === t.id
                ? 'bg-[#83C400] text-black font-semibold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
            }`}
          >
            {t.label} <span className='opacity-60'>({t.count})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className='text-white/40 text-center py-24 border border-dashed border-white/10 rounded-3xl'>
          {leads.length === 0
            ? 'Todavía no entraron leads. Cuando alguien complete el chatbot o el formulario, aparecen acá.'
            : 'No hay leads en este estado.'}
        </p>
      ) : (
        <div className='flex flex-col gap-3'>
          {filtered.map((l) => (
            <LeadCard
              key={l.id}
              lead={l}
              open={openId === l.id}
              onToggle={() => setOpenId(openId === l.id ? null : l.id)}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </>
  )
}

const LeadCard = ({ lead, open, onToggle, onUpdate, onDelete }: {
  lead: Lead
  open: boolean
  onToggle: () => void
  onUpdate: (id: string, data: { status?: string; notes?: string }) => void
  onDelete: (l: Lead) => void
}) => {
  const [notes, setNotes] = useState(lead.notes)
  const src = SOURCE_META[lead.source] ?? { label: lead.source || 'Lead', icon: Inbox }
  const SrcIcon = src.icon
  const st = LEAD_STATUS_META[lead.status as LeadStatus] ?? LEAD_STATUS_META.nuevo

  const fields = [
    { label: 'Email', value: lead.email },
    { label: 'Teléfono', value: lead.phone },
    { label: 'Empresa', value: lead.company },
    { label: 'Cómo nos conoció', value: lead.channel },
    { label: 'Instagram', value: lead.igHandle },
    { label: 'TikTok', value: lead.tiktokHandle },
    { label: 'Negocio', value: lead.business },
    { label: 'Necesita', value: lead.need },
    { label: 'Urgencia', value: lead.urgency },
    { label: 'Momento', value: lead.timing },
    { label: 'Ingresos', value: lead.revenue },
    { label: 'Qué lo motivó', value: lead.motivation },
    { label: 'Compromiso', value: lead.commitment },
    { label: 'Inversión dispuesta', value: lead.investment },
    { label: 'Página', value: lead.pageUrl },
  ].filter((f) => f.value && f.value.trim())

  return (
    <div className='rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden'>
      <button
        onClick={onToggle}
        className='w-full flex items-center gap-4 p-4 text-left hover:bg-white/[0.02] transition-colors'
      >
        <div className='w-10 h-10 rounded-full bg-[#83C400]/10 border border-[#83C400]/20 flex items-center justify-center text-[#83C400] shrink-0'>
          <SrcIcon className='w-4 h-4' />
        </div>
        <div className='min-w-0 flex-1'>
          <div className='flex items-center gap-2 flex-wrap'>
            <h3 className='text-white font-semibold truncate'>{lead.name || lead.email || 'Lead sin nombre'}</h3>
            <span className={`text-[10px] uppercase tracking-widest rounded-full px-2.5 py-0.5 border ${st.cls}`}>
              {st.label}
            </span>
            {lead.scheduledAt && (
              <span className='inline-flex items-center gap-1 text-sky-300 text-[10px] uppercase tracking-widest bg-sky-300/10 border border-sky-300/25 rounded-full px-2.5 py-0.5'>
                <Calendar className='w-3 h-3' /> {fmtDateTime(lead.scheduledAt)}
              </span>
            )}
          </div>
          <span className='text-white/40 text-xs'>{src.label} · {lead.email} · {fmtDate(lead.createdAt)}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-white/40 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className='border-t border-white/10 p-4 md:p-6 flex flex-col gap-6'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3'>
            {fields.map((f) => (
              <div key={f.label} className='flex flex-col'>
                <span className='text-white/40 text-[11px] uppercase tracking-widest'>{f.label}</span>
                <span className='text-white/80 text-sm break-words'>{f.value}</span>
              </div>
            ))}
          </div>

          <div>
            <span className='text-white/40 text-[11px] uppercase tracking-widest block mb-2'>Estado</span>
            <div className='flex flex-wrap gap-2'>
              {LEAD_STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdate(lead.id, { status: s })}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    lead.status === s
                      ? `${LEAD_STATUS_META[s].cls} font-semibold`
                      : 'text-white/50 border-white/15 hover:text-white'
                  }`}
                >
                  {LEAD_STATUS_META[s].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className='text-white/40 text-[11px] uppercase tracking-widest block mb-2'>Notas internas</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder='Anotá lo que hablaste, próximos pasos…'
              className='w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#83C400]/50 transition-colors placeholder:text-white/25 min-h-20 resize-y'
            />
            <div className='flex items-center justify-between mt-3'>
              <button
                onClick={() => onDelete(lead)}
                className='inline-flex items-center gap-1.5 text-white/40 hover:text-red-400 text-xs transition-colors'
              >
                <Trash2 className='w-3.5 h-3.5' /> Eliminar lead
              </button>
              <button
                onClick={() => onUpdate(lead.id, { notes })}
                disabled={notes === lead.notes}
                className='inline-flex items-center gap-1.5 bg-[#83C400] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-full px-4 py-2 text-xs transition-colors'
              >
                <Save className='w-3.5 h-3.5' /> Guardar notas
              </button>
            </div>
            <div className='flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10'>
              <a
                href={`mailto:${lead.email}`}
                className='inline-flex items-center gap-1.5 text-white/60 hover:text-white text-xs border border-white/15 hover:border-white/30 rounded-full px-3 py-1.5 transition-colors'
              >
                <Mail className='w-3.5 h-3.5' /> Responder email
              </a>
              {lead.phone && (
                <a
                  href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                  target='_blank'
                  rel='noreferrer'
                  className='inline-flex items-center gap-1.5 text-white/60 hover:text-white text-xs border border-white/15 hover:border-white/30 rounded-full px-3 py-1.5 transition-colors'
                >
                  <Phone className='w-3.5 h-3.5' /> WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Vista Agenda (llamadas agendadas) ----------

const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const dateParts = (iso: string) => {
  const d = new Date(iso)
  return {
    day: d.getDate(),
    month: MES_CORTO[d.getMonth()],
    time: d.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
    weekday: d.toLocaleDateString('es-BO', { weekday: 'long' }),
  }
}

const AgendaView = ({ leads, search }: { leads: Lead[]; search: string }) => {
  const now = new Date().getTime()
  const q = search.trim().toLowerCase()
  const allWithDate = leads.filter((l) => l.scheduledAt)
  const withDate = allWithDate.filter(
    (l) =>
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.business.toLowerCase().includes(q),
  )
  const upcoming = withDate
    .filter((l) => new Date(l.scheduledAt!).getTime() >= now)
    .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
  const past = withDate
    .filter((l) => new Date(l.scheduledAt!).getTime() < now)
    .sort((a, b) => new Date(b.scheduledAt!).getTime() - new Date(a.scheduledAt!).getTime())

  return (
    <>
      <div className='mb-6'>
        <h2 className='title uppercase leading-none' style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
          Agenda<span className='text-[#83C400]'>.</span>
        </h2>
        <p className='text-white/40 text-sm mt-1.5'>Llamadas agendadas desde el formulario del sitio</p>
      </div>

      {withDate.length === 0 ? (
        <p className='text-white/40 text-center py-24 border border-dashed border-white/10 rounded-3xl'>
          {allWithDate.length === 0
            ? 'No hay llamadas agendadas. Cuando alguien reserve una llamada desde el sitio, aparece acá.'
            : 'No hay llamadas que coincidan con la búsqueda.'}
        </p>
      ) : (
        <div className='flex flex-col gap-8'>
          <div>
            <h3 className='text-white/50 text-[11px] uppercase tracking-[0.25em] mb-3'>Próximas ({upcoming.length})</h3>
            {upcoming.length === 0 ? (
              <p className='text-white/30 text-sm py-6'>No hay llamadas próximas.</p>
            ) : (
              <div className='flex flex-col gap-3'>
                {upcoming.map((l) => <AgendaItem key={l.id} lead={l} />)}
              </div>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h3 className='text-white/50 text-[11px] uppercase tracking-[0.25em] mb-3'>Pasadas ({past.length})</h3>
              <div className='flex flex-col gap-3 opacity-60'>
                {past.map((l) => <AgendaItem key={l.id} lead={l} past />)}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}

const AgendaItem = ({ lead, past = false }: { lead: Lead; past?: boolean }) => {
  const dp = dateParts(lead.scheduledAt!)
  const st = LEAD_STATUS_META[lead.status as LeadStatus] ?? LEAD_STATUS_META.nuevo
  return (
    <div className='flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4'>
      <div className={`w-16 shrink-0 rounded-xl flex flex-col items-center justify-center py-2 border ${
        past ? 'bg-white/5 border-white/10 text-white/50' : 'bg-[#83C400]/10 border-[#83C400]/25 text-[#83C400]'
      }`}>
        <span className='title text-2xl leading-none'>{dp.day}</span>
        <span className='text-[10px] uppercase'>{dp.month}</span>
      </div>
      <div className='min-w-0 flex-1'>
        <div className='flex items-center gap-2 flex-wrap'>
          <h3 className='text-white font-semibold truncate'>{lead.name || lead.email}</h3>
          <span className='inline-flex items-center gap-1 text-white/50 text-xs capitalize'>
            <Clock className='w-3 h-3' /> {dp.weekday} {dp.time}
          </span>
          <span className={`text-[10px] uppercase tracking-widest rounded-full px-2.5 py-0.5 border ${st.cls}`}>{st.label}</span>
        </div>
        <span className='text-white/40 text-xs'>{lead.business || lead.email}</span>
      </div>
      <div className='flex items-center gap-1 shrink-0'>
        <a href={`mailto:${lead.email}`} aria-label='Enviar email' className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors'>
          <Mail className='w-4 h-4' />
        </a>
        {lead.phone && (
          <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target='_blank' rel='noreferrer' aria-label='WhatsApp' className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors'>
            <Phone className='w-4 h-4' />
          </a>
        )}
      </div>
    </div>
  )
}

// ---------- Vista editor ----------

interface EditorViewProps {
  form: FormState
  set: <K extends keyof FormState>(key: K, value: FormState[K]) => void
  onSubmit: (e: FormEvent) => void
  onCancel: () => void
  onUpload: (e: ChangeEvent<HTMLInputElement>) => void
  uploading: boolean
  saving: boolean
  addFaq: () => void
  updateFaq: (i: number, key: keyof BlogFaq, value: string) => void
  removeFaq: (i: number) => void
}

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#83C400]/50 transition-colors placeholder:text-white/25'
const labelCls = 'text-white/60 text-xs uppercase tracking-[0.2em] mb-2 block'

const EditorView = ({
  form, set, onSubmit, onCancel, onUpload, uploading, saving, addFaq, updateFaq, removeFaq,
}: EditorViewProps) => {
  const [bodyTab, setBodyTab] = useState<'write' | 'preview'>('write')
  const [imgLoading, setImgLoading] = useState(false)
  const [imgErr, setImgErr] = useState('')
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Sube una imagen y la inserta como markdown en la posición del cursor.
  const insertBodyImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImgLoading(true)
    setImgErr('')
    try {
      const { url } = await adminUploadImage(file)
      const snippet = `\n\n![](${url})\n\n`
      const ta = bodyRef.current
      const start = ta?.selectionStart ?? form.body.length
      const end = ta?.selectionEnd ?? form.body.length
      set('body', form.body.slice(0, start) + snippet + form.body.slice(end))
    } catch (err) {
      setImgErr(err instanceof Error ? err.message : 'No se pudo subir la imagen')
    } finally {
      setImgLoading(false)
      e.target.value = ''
    }
  }

  return (
  <form onSubmit={onSubmit} className='flex flex-col gap-8'>
    <div className='flex items-center justify-between gap-4'>
      <button
        type='button'
        onClick={onCancel}
        className='inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors'
      >
        <ArrowLeft className='w-4 h-4' /> Volver a la lista
      </button>
      <h2 className='title uppercase text-xl md:text-2xl'>
        {form.id ? 'Editar artículo' : 'Nuevo artículo'}
      </h2>
    </div>

    <div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-8'>
      {/* Columna principal */}
      <div className='flex flex-col gap-6'>
        <div>
          <label className={labelCls}>Título *</label>
          <input
            className={inputCls}
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder='Título del artículo'
            required
          />
        </div>

        <div>
          <label className={labelCls}>Resumen (card del listado)</label>
          <textarea
            className={`${inputCls} min-h-20 resize-y`}
            value={form.excerpt}
            onChange={(e) => set('excerpt', e.target.value)}
            placeholder='Resumen corto que aparece en la card del blog'
          />
        </div>

        <div>
          <label className={labelCls}>Cápsula-respuesta (callout “En resumen”)</label>
          <textarea
            className={`${inputCls} min-h-24 resize-y`}
            value={form.lead}
            onChange={(e) => set('lead', e.target.value)}
            placeholder='Párrafo destacado al inicio del artículo'
          />
        </div>

        <div>
          <div className='flex items-center justify-between gap-3 mb-2 flex-wrap'>
            <label className={`${labelCls} mb-0`}>Cuerpo (markdown)</label>
            <div className='flex items-center gap-3'>
              <label className='inline-flex items-center gap-1.5 text-[#83C400] hover:text-white text-xs font-semibold cursor-pointer'>
                {imgLoading ? <Loader2 className='w-3.5 h-3.5 animate-spin' /> : <ImagePlus className='w-3.5 h-3.5' />}
                Insertar imagen
                <input type='file' accept='image/*' className='hidden' onChange={insertBodyImage} disabled={imgLoading} />
              </label>
              <div className='flex rounded-lg border border-white/10 overflow-hidden'>
                <button
                  type='button'
                  onClick={() => setBodyTab('write')}
                  className={`px-3 py-1.5 text-xs transition-colors ${bodyTab === 'write' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}
                >
                  Escribir
                </button>
                <button
                  type='button'
                  onClick={() => setBodyTab('preview')}
                  className={`px-3 py-1.5 text-xs transition-colors ${bodyTab === 'preview' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}
                >
                  Vista previa
                </button>
              </div>
            </div>
          </div>

          {imgErr && <p className='text-red-400 text-xs mb-2'>{imgErr}</p>}

          {bodyTab === 'write' ? (
            <textarea
              ref={bodyRef}
              className={`${inputCls} min-h-96 resize-y font-mono text-[13px] leading-relaxed`}
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
              placeholder={'## Subtítulo\n\nPárrafo de texto. Usá **negrita** para resaltar.\n\n### Sub-subtítulo\n\n- Item de lista\n- Otro item\n\n![](url de una imagen)'}
            />
          ) : (
            <div className='rounded-xl border border-white/10 bg-black/20 p-5 md:p-6 min-h-96'>
              {form.body.trim()
                ? <ArticleBody markdown={form.body} />
                : <p className='text-white/30 text-sm'>Nada para previsualizar todavía.</p>}
            </div>
          )}

          <p className='text-white/30 text-xs mt-2'>
            Formato: <code>##</code> y <code>###</code> títulos, <code>- </code> listas, <code>**texto**</code> negrita, <code>![](url)</code> imágenes (usá “Insertar imagen”).
          </p>
        </div>

        <div>
          <label className={labelCls}>Párrafo de cierre (bloque CTA)</label>
          <textarea
            className={`${inputCls} min-h-20 resize-y`}
            value={form.cta}
            onChange={(e) => set('cta', e.target.value)}
            placeholder='Texto que invita a contactar al final del artículo'
          />
        </div>

        {/* FAQs */}
        <div>
          <div className='flex items-center justify-between mb-3'>
            <label className={`${labelCls} mb-0`}>Preguntas frecuentes (SEO)</label>
            <button
              type='button'
              onClick={addFaq}
              className='inline-flex items-center gap-1.5 text-[#83C400] hover:text-white text-xs font-semibold transition-colors'
            >
              <Plus className='w-3.5 h-3.5' /> Agregar
            </button>
          </div>
          <div className='flex flex-col gap-3'>
            {form.faqs.length === 0 && (
              <p className='text-white/25 text-xs'>Sin preguntas. Sumá algunas para el schema FAQ (mejor SEO).</p>
            )}
            {form.faqs.map((f, i) => (
              <div key={i} className='rounded-xl border border-white/10 bg-black/20 p-3 flex flex-col gap-2'>
                <div className='flex items-center gap-2'>
                  <input
                    className={`${inputCls} py-2`}
                    value={f.q}
                    onChange={(e) => updateFaq(i, 'q', e.target.value)}
                    placeholder='Pregunta'
                  />
                  <button
                    type='button'
                    onClick={() => removeFaq(i)}
                    className='w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors'
                    aria-label='Quitar pregunta'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
                <textarea
                  className={`${inputCls} py-2 min-h-16 resize-y`}
                  value={f.a}
                  onChange={(e) => updateFaq(i, 'a', e.target.value)}
                  placeholder='Respuesta'
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Columna lateral: metadatos */}
      <div className='flex flex-col gap-6'>
        {/* Portada */}
        <div>
          <label className={labelCls}>Imagen de portada</label>
          <div className='rounded-xl border border-white/10 bg-black/30 overflow-hidden'>
            <div className='aspect-16/10 bg-black/40 flex items-center justify-center'>
              {form.image ? (
                <img src={resolveImage(form.image)} alt='Portada' className='w-full h-full object-cover' />
              ) : (
                <span className='text-white/25 text-xs'>Sin imagen</span>
              )}
            </div>
            <label className='flex items-center justify-center gap-2 py-3 cursor-pointer text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors border-t border-white/10'>
              {uploading ? <Loader2 className='w-4 h-4 animate-spin' /> : <ImagePlus className='w-4 h-4' />}
              {uploading ? 'Subiendo…' : form.image ? 'Cambiar imagen' : 'Subir imagen'}
              <input type='file' accept='image/*' className='hidden' onChange={onUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        <div>
          <label className={labelCls}>Categoría</label>
          <input
            className={inputCls}
            list='cat-list'
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            placeholder='Tendencias'
          />
          <datalist id='cat-list'>
            {CATEGORIES.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>

        <div>
          <label className={labelCls}>Slug (URL)</label>
          <input
            className={inputCls}
            value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
            placeholder='se-genera-del-titulo'
          />
          <p className='text-white/30 text-xs mt-2'>Si lo dejás vacío, se genera automáticamente del título.</p>
        </div>

        <div>
          <label className={labelCls}>Tiempo de lectura</label>
          <input
            className={inputCls}
            value={form.readTime}
            onChange={(e) => set('readTime', e.target.value)}
            placeholder='se calcula solo (ej. 6 min)'
          />
        </div>

        <div className='flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-4'>
          <label className='flex items-center gap-3 cursor-pointer text-sm'>
            <input
              type='checkbox'
              checked={form.featured}
              onChange={(e) => set('featured', e.target.checked)}
              className='accent-[#83C400] w-4 h-4'
            />
            <span>Destacado <span className='text-white/40'>(post grande arriba del blog)</span></span>
          </label>
          <label className='flex items-center gap-3 cursor-pointer text-sm'>
            <input
              type='checkbox'
              checked={form.published}
              onChange={(e) => set('published', e.target.checked)}
              className='accent-[#83C400] w-4 h-4'
            />
            <span>Publicado <span className='text-white/40'>(visible en la web)</span></span>
          </label>
        </div>

        {/* SEO */}
        <div className='flex flex-col gap-4 rounded-xl border border-white/10 bg-black/20 p-4'>
          <span className='text-white/50 text-[11px] uppercase tracking-[0.25em]'>SEO</span>
          <div>
            <label className={labelCls}>Title tag</label>
            <input
              className={inputCls}
              value={form.titleTag}
              onChange={(e) => set('titleTag', e.target.value)}
              placeholder='Se arma del título si lo dejás vacío'
            />
          </div>
          <div>
            <label className={labelCls}>Meta description</label>
            <textarea
              className={`${inputCls} min-h-20 resize-y`}
              value={form.metaDescription}
              onChange={(e) => set('metaDescription', e.target.value)}
              placeholder='120-160 caracteres para Google'
            />
          </div>
        </div>
      </div>
    </div>

    {/* Barra de acciones */}
    <div className='sticky bottom-0 -mx-5 md:-mx-8 lg:-mx-10 px-5 md:px-8 lg:px-10 py-4 bg-[#050505]/90 backdrop-blur-md border-t border-white/10 flex items-center justify-end gap-3'>
      <button
        type='button'
        onClick={onCancel}
        className='text-white/60 hover:text-white text-sm px-5 py-3 rounded-full border border-white/15 hover:border-white/30 transition-colors'
      >
        Cancelar
      </button>
      <button
        type='submit'
        disabled={saving}
        className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white disabled:opacity-60 text-black font-semibold rounded-full px-6 py-3 text-sm transition-colors'
      >
        {saving ? <Loader2 className='w-4 h-4 animate-spin' /> : <Save className='w-4 h-4' />}
        {saving ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Crear artículo'}
      </button>
    </div>
  </form>
  )
}

// ---------- Vista Proyectos (portfolio) ----------

const PROJECT_CATEGORIES = ['Web', 'Contenido', 'Automatización con IA', 'Branding']

const isVideoUrl = (url: string) => /\.(mp4|webm|mov|m4v)$/i.test(url)

interface ProjectFormState {
  id?: string
  title: string
  year: string
  category: string
  image: string
  description: string
  url: string
  links: ProjectLink[]
  gallery: string[]
  videos: string[]
  published: boolean
  sortOrder: number
}

const emptyProjectForm = (): ProjectFormState => ({
  title: '', year: String(new Date().getFullYear()), category: 'Web',
  image: '', description: '', url: '', links: [], gallery: [], videos: [],
  published: true, sortOrder: 0,
})

const toProjectForm = (p: ApiProject): ProjectFormState => ({
  id: p.id, title: p.title, year: p.year, category: p.category, image: p.image,
  description: p.description, url: p.url, links: p.links ?? [],
  gallery: p.gallery ?? [], videos: p.videos ?? [], published: p.published, sortOrder: p.sortOrder,
})

const ProjectsSection = ({ search, flash, onError }: {
  search: string
  flash: (m: string) => void
  onError: (m: string) => void
}) => {
  const [projects, setProjects] = useState<ApiProject[]>([])
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [form, setForm] = useState<ProjectFormState>(emptyProjectForm())
  const [saving, setSaving] = useState(false)

  const reload = useCallback(async () => {
    try {
      setProjects(await adminListProjects())
    } catch (e) {
      onError(errMsg(e))
    } finally {
      setReady(true)
    }
  }, [onError])

  useEffect(() => { void reload() }, [reload])

  const remove = async (p: ApiProject) => {
    if (!window.confirm(`¿Eliminar el proyecto "${p.title}"? Esta acción no se puede deshacer.`)) return
    try {
      await adminDeleteProject(p.id)
      await reload()
      flash('Proyecto eliminado')
    } catch (e) {
      onError(errMsg(e))
    }
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (form.title.trim().length < 2) {
      onError('El título es obligatorio (mínimo 2 caracteres)')
      return
    }
    setSaving(true)
    const payload: UpsertProject = {
      title: form.title,
      year: form.year,
      category: form.category,
      image: form.image,
      description: form.description,
      url: form.url,
      links: form.links.filter((l) => l.label.trim() && l.url.trim()),
      gallery: form.gallery,
      videos: form.videos,
      published: form.published,
      sortOrder: Number(form.sortOrder) || 0,
    }
    try {
      if (form.id) await adminUpdateProject(form.id, payload)
      else await adminCreateProject(payload)
      await reload()
      setView('list')
      flash(form.id ? 'Proyecto guardado' : 'Proyecto creado')
    } catch (err) {
      onError(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  if (!ready) {
    return <div className='py-24 flex justify-center'><Loader2 className='w-6 h-6 animate-spin text-[#83C400]' /></div>
  }

  if (view === 'editor') {
    return (
      <ProjectEditor
        form={form}
        setForm={setForm}
        onSubmit={save}
        onCancel={() => setView('list')}
        saving={saving}
        onError={onError}
      />
    )
  }

  const q = search.trim().toLowerCase()
  const filtered = projects.filter(
    (p) => !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
  )

  return (
    <>
      <div className='flex items-center justify-between gap-4 mb-6'>
        <div>
          <h2 className='title uppercase leading-none' style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
            Proyectos<span className='text-[#83C400]'>.</span>
          </h2>
          <p className='text-white/40 text-sm mt-1.5'>{projects.length} en el panel · se muestran en /proyectos junto a los del sitio</p>
        </div>
        <button
          onClick={() => { setForm(emptyProjectForm()); setView('editor') }}
          className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white text-black font-semibold rounded-full px-5 py-3 text-sm transition-colors shrink-0'
        >
          <Plus className='w-4 h-4' strokeWidth={2.5} /> Nuevo proyecto
        </button>
      </div>

      <div className='mb-6 text-white/45 text-xs bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3'>
        Los 28 proyectos originales del sitio siguen viniendo del código. Acá gestionás los nuevos que subas — aparecen primero en /proyectos.
      </div>

      {filtered.length === 0 ? (
        <p className='text-white/40 text-center py-24 border border-dashed border-white/10 rounded-3xl'>
          {projects.length === 0
            ? 'Todavía no subiste proyectos desde el panel. Creá el primero con “Nuevo proyecto”.'
            : 'No hay proyectos que coincidan con la búsqueda.'}
        </p>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filtered.map((p) => {
            const cover = resolveImage(p.image)
            return (
              <div key={p.id} className='rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden'>
                <div className='relative aspect-16/10 bg-black/40'>
                  {p.image ? (
                    isVideoUrl(p.image)
                      ? <video src={cover} muted loop playsInline className='w-full h-full object-cover' />
                      : <img src={cover} alt={p.title} className='w-full h-full object-cover' />
                  ) : (
                    <div className='w-full h-full flex items-center justify-center text-white/20'><ImagePlus className='w-6 h-6' /></div>
                  )}
                  {!p.published && (
                    <span className='absolute top-2 left-2 text-[10px] uppercase tracking-widest bg-black/60 text-white/70 border border-white/20 rounded-full px-2 py-0.5'>Borrador</span>
                  )}
                </div>
                <div className='p-4'>
                  <span className='text-[#83C400] text-[10px] uppercase tracking-widest'>{p.category} · {p.year}</span>
                  <h3 className='text-white font-semibold truncate mt-1'>{p.title}</h3>
                  <div className='flex items-center gap-1 mt-3'>
                    <button
                      onClick={() => { setForm(toProjectForm(p)); setView('editor') }}
                      className='flex-1 inline-flex items-center justify-center gap-1.5 text-white/70 hover:text-[#83C400] hover:bg-[#83C400]/10 text-xs rounded-lg py-2 transition-colors'
                    >
                      <Pencil className='w-3.5 h-3.5' /> Editar
                    </button>
                    <button
                      onClick={() => remove(p)}
                      className='w-9 h-9 rounded-lg flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors'
                      aria-label='Eliminar proyecto'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

const ProjectEditor = ({ form, setForm, onSubmit, onCancel, saving, onError }: {
  form: ProjectFormState
  setForm: Dispatch<SetStateAction<ProjectFormState>>
  onSubmit: (e: FormEvent) => void
  onCancel: () => void
  saving: boolean
  onError: (m: string) => void
}) => {
  const [uploading, setUploading] = useState<'cover' | 'gallery' | 'video' | null>(null)

  const set = <K extends keyof ProjectFormState>(k: K, v: ProjectFormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }))

  const doUpload = async (file: File): Promise<string | null> => {
    try {
      const { url } = await adminUploadMedia(file)
      return url
    } catch (e) {
      onError(errMsg(e))
      return null
    }
  }

  const onCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading('cover')
    const url = await doUpload(file)
    if (url) set('image', url)
    setUploading(null)
  }
  const onGallery = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading('gallery')
    const url = await doUpload(file)
    if (url) setForm((f) => ({ ...f, gallery: [...f.gallery, url] }))
    setUploading(null)
  }
  const onVideo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading('video')
    const url = await doUpload(file)
    if (url) setForm((f) => ({ ...f, videos: [...f.videos, url] }))
    setUploading(null)
  }

  const addLink = () => setForm((f) => ({ ...f, links: [...f.links, { label: '', url: '' }] }))
  const updateLink = (i: number, k: keyof ProjectLink, v: string) =>
    setForm((f) => ({ ...f, links: f.links.map((l, idx) => (idx === i ? { ...l, [k]: v } : l)) }))
  const removeLink = (i: number) =>
    setForm((f) => ({ ...f, links: f.links.filter((_, idx) => idx !== i) }))
  const removeGallery = (i: number) =>
    setForm((f) => ({ ...f, gallery: f.gallery.filter((_, idx) => idx !== i) }))
  const removeVideo = (i: number) =>
    setForm((f) => ({ ...f, videos: f.videos.filter((_, idx) => idx !== i) }))

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8'>
      <div className='flex items-center justify-between gap-4'>
        <button type='button' onClick={onCancel} className='inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors'>
          <ArrowLeft className='w-4 h-4' /> Volver a la lista
        </button>
        <h2 className='title uppercase text-xl md:text-2xl'>{form.id ? 'Editar proyecto' : 'Nuevo proyecto'}</h2>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8'>
        {/* Principal */}
        <div className='flex flex-col gap-6'>
          <div>
            <label className={labelCls}>Título *</label>
            <input className={inputCls} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder='Nombre del proyecto' required />
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className={labelCls}>Categoría</label>
              <select className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
                {PROJECT_CATEGORIES.map((c) => <option key={c} value={c} className='bg-[#0e0e0e]'>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Año</label>
              <input className={inputCls} value={form.year} onChange={(e) => set('year', e.target.value)} placeholder='2026' />
            </div>
          </div>
          <div>
            <label className={labelCls}>Descripción</label>
            <textarea className={`${inputCls} min-h-28 resize-y`} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder='De qué trata el proyecto (se muestra al abrirlo en el sitio)' />
          </div>
          <div>
            <label className={labelCls}>Link a la web (opcional)</label>
            <input className={inputCls} value={form.url} onChange={(e) => set('url', e.target.value)} placeholder='https://…' />
          </div>

          <div>
            <div className='flex items-center justify-between mb-3'>
              <label className={`${labelCls} mb-0`}>Links con etiqueta (si hay varias webs)</label>
              <button type='button' onClick={addLink} className='inline-flex items-center gap-1.5 text-[#83C400] hover:text-white text-xs font-semibold transition-colors'>
                <Plus className='w-3.5 h-3.5' /> Agregar
              </button>
            </div>
            <div className='flex flex-col gap-2'>
              {form.links.length === 0 && <p className='text-white/25 text-xs'>Sin links con etiqueta.</p>}
              {form.links.map((l, i) => (
                <div key={i} className='flex items-center gap-2'>
                  <input className={`${inputCls} py-2`} value={l.label} onChange={(e) => updateLink(i, 'label', e.target.value)} placeholder='Etiqueta (ej. Ver IKA)' />
                  <input className={`${inputCls} py-2`} value={l.url} onChange={(e) => updateLink(i, 'url', e.target.value)} placeholder='https://…' />
                  <button type='button' onClick={() => removeLink(i)} className='w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors' aria-label='Quitar link'>
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lateral */}
        <div className='flex flex-col gap-6'>
          <div>
            <label className={labelCls}>Portada</label>
            <div className='rounded-xl border border-white/10 bg-black/30 overflow-hidden'>
              <div className='aspect-16/10 bg-black/40 flex items-center justify-center'>
                {form.image ? (
                  isVideoUrl(form.image)
                    ? <video src={resolveImage(form.image)} muted loop playsInline autoPlay className='w-full h-full object-cover' />
                    : <img src={resolveImage(form.image)} alt='Portada' className='w-full h-full object-cover' />
                ) : (
                  <span className='text-white/25 text-xs'>Sin portada</span>
                )}
              </div>
              <label className='flex items-center justify-center gap-2 py-3 cursor-pointer text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors border-t border-white/10'>
                {uploading === 'cover' ? <Loader2 className='w-4 h-4 animate-spin' /> : <ImagePlus className='w-4 h-4' />}
                {uploading === 'cover' ? 'Subiendo…' : form.image ? 'Cambiar portada' : 'Subir portada (imagen o video)'}
                <input type='file' accept='image/*,video/*' className='hidden' onChange={onCover} disabled={uploading !== null} />
              </label>
            </div>
          </div>

          <div>
            <div className='flex items-center justify-between mb-2'>
              <label className={`${labelCls} mb-0`}>Galería (imágenes extra)</label>
              <label className='inline-flex items-center gap-1.5 text-[#83C400] hover:text-white text-xs font-semibold cursor-pointer'>
                {uploading === 'gallery' ? <Loader2 className='w-3.5 h-3.5 animate-spin' /> : <ImagePlus className='w-3.5 h-3.5' />} Agregar
                <input type='file' accept='image/*' className='hidden' onChange={onGallery} disabled={uploading !== null} />
              </label>
            </div>
            {form.gallery.length === 0 ? (
              <p className='text-white/25 text-xs'>Sin imágenes.</p>
            ) : (
              <div className='grid grid-cols-3 gap-2'>
                {form.gallery.map((g, i) => (
                  <div key={i} className='relative aspect-square rounded-lg overflow-hidden bg-black/40 group'>
                    <img src={resolveImage(g)} alt='' className='w-full h-full object-cover' />
                    <button type='button' onClick={() => removeGallery(i)} className='absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 flex items-center justify-center text-white/80 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity' aria-label='Quitar imagen'>
                      <X className='w-3.5 h-3.5' />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className='flex items-center justify-between mb-2'>
              <label className={`${labelCls} mb-0`}>Videos (Contenido)</label>
              <label className='inline-flex items-center gap-1.5 text-[#83C400] hover:text-white text-xs font-semibold cursor-pointer'>
                {uploading === 'video' ? <Loader2 className='w-3.5 h-3.5 animate-spin' /> : <Video className='w-3.5 h-3.5' />} Agregar
                <input type='file' accept='video/*' className='hidden' onChange={onVideo} disabled={uploading !== null} />
              </label>
            </div>
            {form.videos.length === 0 ? (
              <p className='text-white/25 text-xs'>Sin videos.</p>
            ) : (
              <div className='flex flex-col gap-2'>
                {form.videos.map((v, i) => (
                  <div key={i} className='flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 p-2'>
                    <video src={resolveImage(v)} muted className='w-14 h-10 object-cover rounded shrink-0' />
                    <span className='text-white/50 text-xs flex-1 truncate'>Video {i + 1}</span>
                    <button type='button' onClick={() => removeVideo(i)} className='w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors' aria-label='Quitar video'>
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-4'>
            <label className='flex items-center gap-3 cursor-pointer text-sm'>
              <input type='checkbox' checked={form.published} onChange={(e) => set('published', e.target.checked)} className='accent-[#83C400] w-4 h-4' />
              <span>Publicado <span className='text-white/40'>(visible en /proyectos)</span></span>
            </label>
            <div className='flex items-center gap-3 text-sm'>
              <span className='text-white/60'>Orden</span>
              <input type='number' value={form.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} className='w-20 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 text-sm outline-none focus:border-[#83C400]/50' />
              <span className='text-white/30 text-xs'>menor = primero</span>
            </div>
          </div>
        </div>
      </div>

      <div className='sticky bottom-0 -mx-5 md:-mx-8 lg:-mx-10 px-5 md:px-8 lg:px-10 py-4 bg-[#050505]/90 backdrop-blur-md border-t border-white/10 flex items-center justify-end gap-3'>
        <button type='button' onClick={onCancel} className='text-white/60 hover:text-white text-sm px-5 py-3 rounded-full border border-white/15 hover:border-white/30 transition-colors'>
          Cancelar
        </button>
        <button type='submit' disabled={saving} className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white disabled:opacity-60 text-black font-semibold rounded-full px-6 py-3 text-sm transition-colors'>
          {saving ? <Loader2 className='w-4 h-4 animate-spin' /> : <Save className='w-4 h-4' />}
          {saving ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Crear proyecto'}
        </button>
      </div>
    </form>
  )
}

// ---------- Vista Configuración del sitio ----------

const SettingsSection = ({ flash, onError }: {
  flash: (m: string) => void
  onError: (m: string) => void
}) => {
  const [form, setForm] = useState<SiteConfig | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminGetConfig().then(setForm).catch((e) => onError(errMsg(e)))
  }, [onError])

  if (!form) {
    return <div className='py-24 flex justify-center'><Loader2 className='w-6 h-6 animate-spin text-[#83C400]' /></div>
  }

  const set = <K extends keyof SiteConfig>(k: K, v: SiteConfig[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f))

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = await adminUpdateConfig(form)
      setForm(saved)
      flash('Configuración guardada')
    } catch (err) {
      onError(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  const field = (label: string, key: keyof SiteConfig, extra?: { type?: string; placeholder?: string; hint?: string }) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        className={inputCls}
        type={extra?.type ?? 'text'}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        placeholder={extra?.placeholder}
      />
      {extra?.hint && <p className='text-white/30 text-xs mt-2'>{extra.hint}</p>}
    </div>
  )

  return (
    <form onSubmit={save} className='max-w-3xl flex flex-col gap-8'>
      <div>
        <h2 className='title uppercase leading-none' style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
          Configuración<span className='text-[#83C400]'>.</span>
        </h2>
        <p className='text-white/40 text-sm mt-1.5'>Estos datos alimentan el footer, el menú y la página de contacto del sitio.</p>
      </div>

      <div className='rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col gap-5'>
        <span className='text-white/50 text-[11px] uppercase tracking-[0.25em]'>Contacto</span>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
          {field('Nombre de la empresa', 'companyName')}
          {field('Ubicación', 'location')}
          {field('Email', 'email', { type: 'email' })}
          {field('WhatsApp', 'whatsapp', {
            placeholder: '59177314890',
            hint: 'Solo números, con código de país (Bolivia: 591). Se usa en los botones de WhatsApp.',
          })}
          {field('Teléfono (opcional)', 'phone')}
        </div>
      </div>

      <div className='rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col gap-5'>
        <span className='text-white/50 text-[11px] uppercase tracking-[0.25em]'>Redes sociales (URLs)</span>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
          {field('Instagram', 'instagram', { placeholder: 'https://instagram.com/…' })}
          {field('LinkedIn', 'linkedin', { placeholder: 'https://linkedin.com/…' })}
          {field('Facebook', 'facebook', { placeholder: 'https://facebook.com/…' })}
          {field('TikTok (opcional)', 'tiktok', { placeholder: 'https://tiktok.com/@…' })}
        </div>
      </div>

      <div className='flex justify-end'>
        <button
          type='submit'
          disabled={saving}
          className='inline-flex items-center gap-2 bg-[#83C400] hover:bg-white disabled:opacity-60 text-black font-semibold rounded-full px-6 py-3 text-sm transition-colors'
        >
          {saving ? <Loader2 className='w-4 h-4 animate-spin' /> : <Save className='w-4 h-4' />}
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}
