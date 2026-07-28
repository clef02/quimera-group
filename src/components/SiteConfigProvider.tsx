import { useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_CONFIG, SiteConfigContext, type SiteConfig } from '../lib/siteConfig'
import { fetchConfig } from '../lib/blogApi'

/**
 * Provee la config del sitio (contacto + redes) a toda la app. El contexto ya
 * trae DEFAULT_CONFIG por defecto (ver siteConfig.ts), así que cualquier
 * componente que use `useSiteConfig()` funciona incluso sin provider (ej. en el
 * pre-render). En el cliente, este provider fetchea la API y actualiza.
 */
export const SiteConfigProvider = ({ children }: { children: ReactNode }) => {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG)

  useEffect(() => {
    fetchConfig()
      .then((c) => setConfig({ ...DEFAULT_CONFIG, ...c }))
      .catch(() => { /* si la API no responde, quedan los defaults */ })
  }, [])

  return <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>
}
