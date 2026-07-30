import { describe, expect, it } from 'vitest'
import { toVoiceWsUrl } from './backendUrl'

/**
 * Esta lógica es la que decide contra qué servidor habla el sitio en vivo, y
 * falla de la peor manera: en silencio. El build sale verde, el sitio carga
 * bien, y recién se nota que el chatbot no conecta cuando un visitante lo abre.
 *
 * Los dos formatos de VITE_BACKEND_URL tienen que seguir funcionando: la
 * absoluta de desarrollo y la relativa de producción.
 */
describe('toVoiceWsUrl', () => {
  const PROD = 'https://groupquimera.com.bo'

  it('convierte la base relativa de producción a wss del mismo origen', () => {
    // El caso que importa: /api + página en https -> wss://dominio/api/voice/stream.
    // Coincide con el `location /api/` del nginx (deploy/nginx-api.conf.example
    // en el repo de la API).
    expect(toVoiceWsUrl('/api', PROD)).toBe(
      'wss://groupquimera.com.bo/api/voice/stream',
    )
  })

  it('convierte la base absoluta de desarrollo a ws', () => {
    expect(toVoiceWsUrl('http://localhost:3001', 'http://localhost:5173')).toBe(
      'ws://localhost:3001/voice/stream',
    )
  })

  it('ignora el origen de la página cuando la base es absoluta', () => {
    // Una base absoluta manda: no se resuelve contra el origen del sitio.
    expect(toVoiceWsUrl('https://api.otrodominio.com', PROD)).toBe(
      'wss://api.otrodominio.com/voice/stream',
    )
  })

  it('elige el esquema por el de la página, no por el texto de la base', () => {
    // Un sitio servido por http no puede abrir un wss, y al revés el browser
    // bloquea el ws inseguro desde una página https (mixed content).
    expect(toVoiceWsUrl('/api', 'http://localhost:4173')).toBe(
      'ws://localhost:4173/api/voice/stream',
    )
  })

  it('tolera la barra final en la base', () => {
    // Un `/api/` en el .env no tiene que generar `//voice/stream`.
    expect(toVoiceWsUrl('/api/', PROD)).toBe(
      'wss://groupquimera.com.bo/api/voice/stream',
    )
    expect(toVoiceWsUrl('http://localhost:3001/', 'http://localhost:5173')).toBe(
      'ws://localhost:3001/voice/stream',
    )
  })

  it('nunca devuelve una URL sin esquema ws/wss', () => {
    // La regresión concreta que rompía producción: el código viejo hacía
    // base.replace(/^http/, 'ws'), que sobre '/api' no cambia nada y devolvía
    // '/api/voice/stream' — un string que WebSocket no puede usar tal cual.
    for (const base of ['/api', '/api/', 'http://localhost:3001', PROD]) {
      for (const origin of [PROD, 'http://localhost:5173']) {
        expect(toVoiceWsUrl(base, origin)).toMatch(/^wss?:\/\//)
      }
    }
  })
})
