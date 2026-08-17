import { describe, expect, it } from 'vitest'
import {
  NAV_LINKS,
  FOOTER_LINKS,
  BLOG_LINK,
  SERVICE_LINKS,
  contactChannels,
  socialLinks,
  type NavLink,
} from './navigation'
import { DEFAULT_CONFIG, type SiteConfig } from '../lib/siteConfig'

/**
 * Un link roto en la navbar o el footer no rompe nada visible: el build sale
 * verde, la página carga, y el visitante hace click y no pasa nada. Así
 * llegaron a producción cinco `href="#"` (Privacidad, Términos, Cookies,
 * Legales) y un "Método" que iba a /nosotros, la misma página que la entrada
 * "Nosotros" de al lado.
 *
 * Acá se testea solo la forma de los datos, que es lógica pura. Que cada `to`
 * exista de verdad y devuelva 200 lo verifica e2e/site.spec.ts contra el build
 * servido por el simulador de nginx — es una prueba más fuerte que mirar
 * routes.tsx, porque también atrapa la ruta que quedó fuera de PRERENDER_ROUTES.
 * No se lee routes.tsx desde acá a propósito: necesitaría `node:fs`, y
 * tsconfig.app.json declara `types: ["vite/client"]` justo para que el código
 * del front no pueda alcanzar APIs de Node.
 */

const LISTS: ReadonlyArray<readonly [string, NavLink[]]> = [
  ['NAV_LINKS', NAV_LINKS],
  ['FOOTER_LINKS', FOOTER_LINKS],
  ['SERVICE_LINKS', SERVICE_LINKS],
]
const ALL_LINKS = [...NAV_LINKS, ...FOOTER_LINKS, ...SERVICE_LINKS]

describe('links internos de navbar y footer', () => {
  it('ninguno es un ancla ni un "#" suelto', () => {
    // El caso concreto: "Agendar llamada" apuntaba a "#contacto", un id que solo
    // existe en home, proyectos y nosotros. La navbar se monta en las 12 rutas
    // públicas, así que en 9 de ellas el link no llevaba a ninguna parte.
    for (const link of ALL_LINKS) {
      expect(link.to, `"${link.label}" no es una ruta interna limpia`)
        .toMatch(/^\/[a-z0-9/-]*$/)
    }
  })

  it('no repite destinos ni etiquetas dentro de una lista', () => {
    for (const [name, list] of LISTS) {
      const tos = list.map((l) => l.to)
      const labels = list.map((l) => l.label)
      expect(new Set(tos).size, `${name} manda dos entradas a la misma ruta`).toBe(tos.length)
      expect(new Set(labels).size, `${name} repite una etiqueta`).toBe(labels.length)
    }
  })

  it('el menú del footer es exactamente el recorrido comercial', () => {
    // Decisión explícita: el menú de la derecha del footer lista solo estas
    // cinco. El Blog sale de ahí y se renderiza en la columna izquierda.
    expect(FOOTER_LINKS.map((l) => l.label)).toEqual([
      'Inicio',
      'Servicios',
      'Proyectos',
      'Nosotros',
      'Contacto',
    ])
    expect(FOOTER_LINKS).not.toContainEqual(BLOG_LINK)
  })

  it('el blog está en la navbar y se define una sola vez', () => {
    // Se renderiza en tres lugares (lista de la navbar, columna izquierda del
    // footer, y como exclusión del menú del footer) desde una sola constante.
    expect(NAV_LINKS).toContainEqual(BLOG_LINK)
    expect(NAV_LINKS.filter((l) => l.to === BLOG_LINK.to)).toHaveLength(1)
  })

  it('el menú del footer es un subconjunto del de la navbar', () => {
    // FOOTER_LINKS se deriva de NAV_LINKS: ninguna etiqueta puede terminar
    // apuntando a una ruta distinta según el componente que la renderice.
    for (const link of FOOTER_LINKS) {
      expect(NAV_LINKS, `${link.label} no sale de NAV_LINKS`).toContainEqual(link)
    }
  })

  it('cubre las cinco landings de servicio', () => {
    // Son las páginas de SEO: si una se cae del menú pierde su link interno
    // desde todas las rutas del sitio.
    expect(SERVICE_LINKS.map((s) => s.to).sort()).toEqual([
      '/automatizacion-ia',
      '/branding',
      '/diseno-web',
      '/publicidad',
      '/redes-sociales',
    ])
  })
})

describe('canales de contacto y redes derivados de la config', () => {
  it('la config por defecto no produce ningún href vacío ni relativo', () => {
    const links = [...contactChannels(DEFAULT_CONFIG), ...socialLinks(DEFAULT_CONFIG)]
    expect(links.length).toBeGreaterThan(0)
    for (const l of links) {
      expect(l.href, l.label).toMatch(/^(https?:|mailto:)/)
    }
  })

  it('omite las redes sin cargar en vez de renderizar un href vacío', () => {
    // Un <a href=''> no abre nada: recarga la ruta actual. `tiktok` viene vacío
    // en DEFAULT_CONFIG pero es editable desde el panel admin, y hasta ahora
    // ningún componente lo mostraba aunque lo cargaran.
    expect(socialLinks(DEFAULT_CONFIG).map((s) => s.label)).not.toContain('TikTok')

    const conTikTok: SiteConfig = { ...DEFAULT_CONFIG, tiktok: 'https://tiktok.com/@quimera' }
    expect(socialLinks(conTikTok).map((s) => s.label)).toContain('TikTok')
  })

  it('omite los canales de contacto sin dato', () => {
    // Sin este filtro quedaban a la vista un "https://wa.me/" y un "mailto:".
    const vacia: SiteConfig = { ...DEFAULT_CONFIG, whatsapp: '', email: '' }
    expect(contactChannels(vacia)).toEqual([])
  })
})
