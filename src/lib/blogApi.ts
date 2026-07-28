import { blogPosts, type BlogPost, type BlogFaq } from '../data/blog'
import type { SiteConfig } from './siteConfig'

/** Base del backend NestJS — mismo patrón que el resto del front. */
export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ??
  'http://localhost:3001') as string

const TOKEN_KEY = 'quimera_admin_token'

/** Item liviano del listado (sin cuerpo). */
export type BlogListItem = Pick<
  BlogPost,
  'slug' | 'title' | 'category' | 'excerpt' | 'image' | 'date' | 'isoDate' | 'readTime' | 'featured'
>

/** Post completo del panel admin (agrega id y estado de publicación). */
export type AdminPost = BlogPost & { id: string; published: boolean }

/** Payload para crear/editar (title obligatorio, el resto opcional). */
export interface UpsertPost {
  slug?: string
  title: string
  category?: string
  excerpt?: string
  image?: string
  readTime?: string
  featured?: boolean
  published?: boolean
  titleTag?: string
  metaDescription?: string
  lead?: string
  body?: string
  cta?: string
  faqs?: BlogFaq[]
  publishedAt?: string
}

// ---------- Sesión (token JWT en localStorage) ----------

export const getToken = (): string | null =>
  typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null

export const setToken = (t: string): void => {
  localStorage.setItem(TOKEN_KEY, t)
}

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
}

export const isLoggedIn = (): boolean => !!getToken()

/**
 * Resuelve la ruta de imagen a una URL cargable:
 *  - /uploads/... → servida por el backend (otro origen en dev)
 *  - el resto (/blog/..., http..., asset bundleado) se deja igual.
 */
export const resolveImage = (url?: string): string => {
  if (!url) return ''
  if (url.startsWith('/uploads')) return `${BACKEND_URL}${url}`
  return url
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg: string | string[] = `Error ${res.status}`
    try {
      const body = (await res.json()) as { message?: string | string[] }
      if (body?.message) msg = body.message
    } catch {
      /* respuesta sin JSON */
    }
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg)
  }
  return res.json() as Promise<T>
}

async function authFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers: { ...(init.headers ?? {}), Authorization: `Bearer ${token ?? ''}` },
  })
  if (res.status === 401) {
    clearToken()
    throw new Error('Sesión expirada, iniciá sesión de nuevo')
  }
  return parse<T>(res)
}

// ---------- Público ----------

export const fetchPosts = async (): Promise<BlogListItem[]> =>
  parse(await fetch(`${BACKEND_URL}/blog`))

export const fetchPost = async (slug: string): Promise<BlogPost> =>
  parse(await fetch(`${BACKEND_URL}/blog/${encodeURIComponent(slug)}`))

// ---------- Auth ----------

export const login = async (
  email: string,
  password: string,
): Promise<{ token: string; email: string }> =>
  parse(
    await fetch(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),
  )

export const checkSession = (): Promise<{ email: string }> => authFetch('/auth/me')

// ---------- Admin (requieren token) ----------

export const adminListPosts = (): Promise<AdminPost[]> => authFetch('/admin/blog')

export const adminGetPost = (id: string): Promise<AdminPost> =>
  authFetch(`/admin/blog/${id}`)

export const adminCreatePost = (data: UpsertPost): Promise<AdminPost> =>
  authFetch('/admin/blog', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const adminUpdatePost = (
  id: string,
  data: Partial<UpsertPost>,
): Promise<AdminPost> =>
  authFetch(`/admin/blog/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const adminDeletePost = (id: string): Promise<{ ok: boolean }> =>
  authFetch(`/admin/blog/${id}`, { method: 'DELETE' })

export const adminUploadImage = (file: File): Promise<{ url: string }> => {
  const form = new FormData()
  form.append('file', file)
  return authFetch('/admin/blog/upload', { method: 'POST', body: form })
}

/**
 * Pide un borrador escrito por IA: el backend busca el tema en internet y lo
 * redacta. Devuelve el borrador al instante (con placeholder); el contenido se
 * completa en segundo plano en ~1 minuto.
 */
export const adminGenerateDraft = (titulo: string, tema?: string): Promise<AdminPost> =>
  authFetch('/admin/blog/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ titulo, tema }),
  })

// ---------- CRM de leads ----------

export type LeadStatus = 'nuevo' | 'contactado' | 'cliente' | 'perdido'

export interface Lead {
  id: string
  /** chat | form | booking */
  source: string
  name: string
  email: string
  phone: string
  company: string
  need: string
  business: string
  urgency: string
  channel: string
  igHandle: string
  tiktokHandle: string
  timing: string
  revenue: string
  motivation: string
  commitment: string
  investment: string
  pageUrl: string
  scheduledAt: string | null
  status: string
  notes: string
  createdAt: string
}

export interface LeadStats {
  total: number
  nuevo: number
  contactado: number
  cliente: number
  perdido: number
}

export const adminListLeads = (): Promise<Lead[]> => authFetch('/admin/leads')

export const adminLeadStats = (): Promise<LeadStats> => authFetch('/admin/leads/stats')

export const adminUpdateLead = (
  id: string,
  data: { status?: string; notes?: string },
): Promise<Lead> =>
  authFetch(`/admin/leads/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const adminDeleteLead = (id: string): Promise<{ ok: boolean }> =>
  authFetch(`/admin/leads/${id}`, { method: 'DELETE' })

// ---------- Portfolio (proyectos administrables) ----------

export interface ProjectLink {
  label: string
  url: string
}

/** Proyecto de la API — compatible con el `Project` que consume ProjectSheet. */
export interface ApiProject {
  id: string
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
  createdAt?: string
}

export interface UpsertProject {
  title: string
  year?: string
  category?: string
  image?: string
  description?: string
  url?: string
  links?: ProjectLink[]
  gallery?: string[]
  videos?: string[]
  published?: boolean
  sortOrder?: number
}

export const fetchProjects = async (): Promise<ApiProject[]> =>
  parse(await fetch(`${BACKEND_URL}/projects`))

export const adminListProjects = (): Promise<ApiProject[]> => authFetch('/admin/projects')

export const adminGetProject = (id: string): Promise<ApiProject> =>
  authFetch(`/admin/projects/${id}`)

export const adminCreateProject = (data: UpsertProject): Promise<ApiProject> =>
  authFetch('/admin/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const adminUpdateProject = (
  id: string,
  data: Partial<UpsertProject>,
): Promise<ApiProject> =>
  authFetch(`/admin/projects/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const adminDeleteProject = (id: string): Promise<{ ok: boolean }> =>
  authFetch(`/admin/projects/${id}`, { method: 'DELETE' })

export const adminUploadMedia = (file: File): Promise<{ url: string }> => {
  const form = new FormData()
  form.append('file', file)
  return authFetch('/admin/projects/upload', { method: 'POST', body: form })
}

// ---------- Configuración del sitio ----------

export const fetchConfig = async (): Promise<SiteConfig> =>
  parse(await fetch(`${BACKEND_URL}/config`))

export const adminGetConfig = (): Promise<SiteConfig> => authFetch('/admin/config')

export const adminUpdateConfig = (data: Partial<SiteConfig>): Promise<SiteConfig> =>
  authFetch('/admin/config', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

// ---------- Analítica ----------

const VISITOR_KEY = 'quimera_visitor_id'

/** Id anónimo y persistente del visitante (para contar únicos). Vacío si no hay storage. */
const getVisitorId = (): string => {
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch {
    return ''
  }
}

/**
 * Registra una visita — best-effort, nunca rompe la navegación. Usa keepalive
 * para que el pedido sobreviva aunque el usuario cambie de página al toque.
 */
export const trackPageView = (path: string): void => {
  try {
    const body = JSON.stringify({
      path,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      visitorId: getVisitorId(),
    })
    void fetch(`${BACKEND_URL}/analytics/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* noop */
  }
}

export interface AnalyticsPoint {
  date: string
  views: number
  visitors: number
}

export interface AnalyticsOverview {
  days: number
  range: { from: string; to: string }
  totals: {
    views: number
    visitors: number
    conversions: number
    conversionRate: number
    prevViews: number
    prevVisitors: number
    prevConversions: number
  }
  series: AnalyticsPoint[]
  topPages: { path: string; count: number }[]
  topReferrers: { label: string; count: number }[]
}

export const adminGetAnalytics = (days = 14): Promise<AnalyticsOverview> =>
  authFetch(`/admin/analytics?days=${days}`)

export { blogPosts }
