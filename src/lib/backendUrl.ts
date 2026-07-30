/**
 * Única fuente de la URL del backend NestJS.
 *
 * Antes esta línea estaba copiada en cuatro archivos (blogApi, useVoiceAgent,
 * QualificationWizard, SchedulePicker), cada uno con su propio fallback a
 * localhost. Por eso, cuando el build de producción se llevó la URL de
 * desarrollo horneada, se rompieron los cuatro a la vez y había que acordarse
 * de revisar los cuatro. Ahora se cambia en un solo lugar.
 *
 * El valor sale de VITE_BACKEND_URL, que Vite reemplaza EN TIEMPO DE BUILD:
 *   dev  -> http://localhost:3001  (.env.local)
 *   prod -> /api                   (.env.production, mismo origen vía nginx)
 * Ver deploy/README.md.
 */
export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ??
  'http://localhost:3001') as string

/**
 * Deriva la URL del relay de voz a partir de la base del backend.
 *
 * Los dos formatos de VITE_BACKEND_URL tienen que funcionar: la absoluta de dev
 * (`http://localhost:3001`) y la relativa de producción (`/api`). Un replace de
 * texto sobre la relativa no cambiaría nada y dejaría un string sin esquema, así
 * que se resuelve con new URL() contra el origen de la página —que no toca una
 * URL absoluta— y recién ahí se le cambia el protocolo a ws/wss.
 *
 * Recibe base y origen por parámetro en vez de leerlos de adentro para poder
 * testearla sin un browser.
 */
export const toVoiceWsUrl = (base: string, pageOrigin: string): string => {
  const url = new URL(base.replace(/\/$/, '') + '/voice/stream', pageOrigin)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

/** La de arriba, ya atada al entorno real del navegador. */
export const voiceWsUrl = (): string =>
  toVoiceWsUrl(BACKEND_URL, window.location.origin)
