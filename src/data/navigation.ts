import type { SiteConfig } from '../lib/siteConfig'
import { waLink } from '../lib/siteConfig'

/**
 * Fuente única de los links de navegación del sitio (navbar + footer).
 *
 * POR QUÉ EXISTE ESTE ARCHIVO
 * Antes cada componente tenía su propia lista y las dos se habían separado:
 * el footer mandaba "Método" a /nosotros duplicando la entrada "Nosotros", la
 * navbar tenía tres links legales apuntando a "#" (páginas que no existen) y
 * "Agendar llamada" apuntaba a "#contacto", un ancla que solo existe en 3 de
 * las 12 rutas públicas. Con una sola lista eso no se puede volver a separar.
 *
 * REGLA: todo `to` de acá tiene que ser una ruta real de router/routes.tsx.
 * Si agregás una entrada nueva, sumá también la ruta a PRERENDER_ROUTES o no
 * se genera su HTML estático.
 */

export interface NavLink {
  /** Ruta interna real. Se renderiza con <Link>, nunca con <a href>. */
  to: string
  label: string
}

/**
 * El blog se declara aparte porque cada superficie lo ubica distinto: la navbar
 * lo lista con las demás páginas, y el footer lo saca del menú principal para
 * mostrarlo en la columna izquierda, debajo de los datos de contacto. Definido
 * una sola vez para que las dos ubicaciones no puedan apuntar a rutas distintas.
 */
export const BLOG_LINK: NavLink = { label: 'Blog', to: '/blog' }

/**
 * Menú de la navbar: todas las páginas, en orden de embudo — qué hacemos →
 * prueba → quiénes somos → contenido → contacto.
 */
export const NAV_LINKS: NavLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios', to: '/servicios' },
  { label: 'Proyectos', to: '/proyectos' },
  { label: 'Nosotros', to: '/nosotros' },
  BLOG_LINK,
  { label: 'Contacto', to: '/contacto' },
]

/** Rutas que el menú principal del footer deja afuera (ver BLOG_LINK). */
const FOOTER_EXCLUDES = [BLOG_LINK.to]

/**
 * Menú principal del footer: Inicio, Servicios, Proyectos, Nosotros, Contacto.
 *
 * Se deriva de NAV_LINKS en vez de escribirse a mano para que las dos listas no
 * puedan mandar la misma etiqueta a rutas distintas — que es exactamente cómo
 * empezó el desorden que este archivo vino a arreglar. Para sumar o sacar una
 * entrada del footer, editá FOOTER_EXCLUDES.
 */
export const FOOTER_LINKS: NavLink[] = NAV_LINKS.filter(
  (l) => !FOOTER_EXCLUDES.includes(l.to),
)

/**
 * Las cinco landings de servicio. El label es el nombre comercial y la ruta el
 * slug elegido por SEO — por eso "Desarrollo Web" vive en /diseno-web y no en
 * /desarrollo-web. No los alinees "para que coincidan": las rutas ya están
 * indexadas y en public/sitemap.xml.
 */
export const SERVICE_LINKS: NavLink[] = [
  { label: 'Desarrollo Web', to: '/diseno-web' },
  { label: 'Publicidad Digital', to: '/publicidad' },
  { label: 'Contenido y Redes', to: '/redes-sociales' },
  { label: 'Automatización con IA', to: '/automatizacion-ia' },
  { label: 'Identidad de Marca', to: '/branding' },
]

export interface ExternalLink {
  label: string
  href: string
  /**
   * Texto a mostrar cuando el contexto pide el dato en vez de la etiqueta: la
   * navbar lista "Email", el footer muestra la dirección real.
   */
  display?: string
}

/**
 * Canales de contacto externos, solo con destino cargado.
 *
 * A propósito NO acepta destinos internos: mezclar una ruta del sitio en una
 * lista que se renderiza con <a href> fue justo lo que dejó "Agendar llamada"
 * apuntando a un ancla inexistente. Lo interno va por MAIN_LINKS.
 */
export const contactChannels = (config: SiteConfig): ExternalLink[] =>
  [
    {
      label: 'WhatsApp',
      href: config.whatsapp.trim() ? waLink(config.whatsapp) : '',
      display: `+${config.whatsapp}`,
    },
    {
      label: 'Email',
      href: config.email.trim() ? `mailto:${config.email}` : '',
      display: config.email,
    },
  ].filter((c) => c.href !== '')

/**
 * Redes sociales con URL cargada.
 *
 * El filtro no es cosmético: `config.tiktok` viene vacío por defecto y un
 * <a href=''> no abre nada — recarga la ruta actual. TikTok se edita en el
 * panel admin (Configuración del sitio), así que aparece solo cuando lo cargan.
 */
export const socialLinks = (config: SiteConfig): ExternalLink[] =>
  [
    { label: 'Instagram', href: config.instagram },
    { label: 'LinkedIn', href: config.linkedin },
    { label: 'Facebook', href: config.facebook },
    { label: 'TikTok', href: config.tiktok },
  ].filter((s) => s.href.trim() !== '')
