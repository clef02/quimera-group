// Genera public/og-image.png (1200×630) — placeholder branded para previews
// en WhatsApp / LinkedIn / Twitter mientras no haya un asset diseñado.
// Re-ejecutar con `node scripts/build-og-image.mjs` si se ajusta el copy o colores.

import sharp from 'sharp'
import { writeFileSync } from 'fs'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow1" cx="85%" cy="15%" r="50%">
      <stop offset="0%" stop-color="#83C400" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#83C400" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="10%" cy="90%" r="40%">
      <stop offset="0%" stop-color="#83C400" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#83C400" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="#050505"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>

  <!-- Eyebrow top -->
  <g transform="translate(80, 90)">
    <circle cx="0" cy="-5" r="6" fill="#83C400"/>
    <text x="20" y="0" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="500" letter-spacing="4" fill="#ffffff" fill-opacity="0.5">QUIMERA GROUP</text>
  </g>

  <!-- Big title -->
  <text x="80" y="320" font-family="system-ui, -apple-system, sans-serif" font-size="96" font-weight="700" fill="#ffffff" letter-spacing="-3">
    Marketing.
  </text>
  <text x="80" y="430" font-family="system-ui, -apple-system, sans-serif" font-size="96" font-weight="700" fill="#83C400" letter-spacing="-3">
    Estrategia. IA.
  </text>

  <!-- Subtitle -->
  <text x="80" y="540" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="400" fill="#ffffff" fill-opacity="0.65">
    Consultora estratégica · Bolivia + LATAM
  </text>

  <!-- Bottom-right accent (Q-like mark) -->
  <g transform="translate(1060, 520)">
    <circle cx="0" cy="0" r="28" fill="none" stroke="#83C400" stroke-width="6"/>
    <line x1="20" y1="20" x2="36" y2="36" stroke="#83C400" stroke-width="6" stroke-linecap="round"/>
  </g>
</svg>`

const buf = Buffer.from(svg)
await sharp(buf).png({ quality: 95 }).toFile('./public/og-image.png')
const meta = await sharp('./public/og-image.png').metadata()
console.log(`OG image generada: ${meta.width}x${meta.height}, ${meta.size ?? '?'} bytes`)
