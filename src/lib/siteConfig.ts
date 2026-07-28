/** Config editable del sitio (datos de contacto y redes). */
export interface SiteConfig {
  companyName: string
  location: string
  email: string
  /** Solo dígitos, formato internacional (ej. 59177314890). */
  whatsapp: string
  phone: string
  instagram: string
  linkedin: string
  facebook: string
  tiktok: string
}

/**
 * Defaults = los valores que hoy están hardcodeados en el sitio. Sirven de
 * fallback: si la API no responde o en el pre-render (sin provider), el sitio
 * muestra estos valores y nada se rompe.
 */
export const DEFAULT_CONFIG: SiteConfig = {
  companyName: 'Quimera Group S.A.',
  location: 'Bolivia',
  email: 'hola@groupquimera.com',
  whatsapp: '59177314890',
  phone: '',
  instagram: 'https://www.instagram.com/quimera_marketing/',
  linkedin: 'https://www.linkedin.com/company/quimeramarketing/posts/?feedView=all',
  facebook: 'https://www.facebook.com/Marketing.Quimera/',
  tiktok: '',
}

/** Link de WhatsApp a partir del número (limpia todo lo que no sea dígito). */
export const waLink = (whatsapp: string): string =>
  `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`

// Contexto + hook viven acá (archivo no-componente) para que el provider .tsx
// solo exporte un componente y no rompa el Fast Refresh.
import { createContext, useContext } from 'react'

export const SiteConfigContext = createContext<SiteConfig>(DEFAULT_CONFIG)

/** Config del sitio. Devuelve los defaults si no hay provider (ej. pre-render). */
export const useSiteConfig = (): SiteConfig => useContext(SiteConfigContext)
