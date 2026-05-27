/**
 * Metadata por página: title + description + Open Graph + Twitter + canonical.
 *
 * Aprovecha el hoisting nativo de React 19 — todos estos tags suben al <head>
 * automáticamente cuando el componente se monta.
 *
 * La URL absoluta se arma con VITE_SITE_URL (setear en Vercel). Sin esa env
 * caemos al dominio de producción asumido; igual sirve la estructura completa.
 */

interface PageMetaProps {
  /** Título completo de la pestaña (suele terminar en "| Quimera Group"). */
  title: string
  /** Descripción de 1-2 oraciones, ~120-160 caracteres. */
  description: string
  /** Path absoluto de la página, ej. "/servicios". */
  path: string
  /** Imagen OG, default /og-image.png. Pasar override si la página tiene una propia. */
  image?: string
}

const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://groupquimera.com.bo'
).replace(/\/$/, '')

const DEFAULT_IMAGE = '/og-image.png'

export const PageMeta = ({ title, description, path, image = DEFAULT_IMAGE }: PageMetaProps) => {
  const url = `${SITE_URL}${path}`
  const fullImage = image.startsWith('http') ? image : `${SITE_URL}${image}`

  return (
    <>
      <title>{title}</title>
      <meta name='description' content={description} />
      <link rel='canonical' href={url} />

      {/* Open Graph (Facebook, WhatsApp, LinkedIn, Slack, Discord, etc.) */}
      <meta property='og:type' content='website' />
      <meta property='og:site_name' content='Quimera Group' />
      <meta property='og:locale' content='es_BO' />
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:url' content={url} />
      <meta property='og:image' content={fullImage} />
      <meta property='og:image:width' content='1200' />
      <meta property='og:image:height' content='630' />
      <meta property='og:image:alt' content='Quimera Group — Consultora estratégica' />

      {/* Twitter / X */}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      <meta name='twitter:image' content={fullImage} />
    </>
  )
}
