// Comprime todos los .mp4 de src/assets/ a archivos .optimized.mp4
// No sobrescribe originales — compará calidad y reemplazá a mano si te gusta.
//
// Uso: node scripts/optimize-videos.mjs
//      node scripts/optimize-videos.mjs --replace   (reemplaza in-place haciendo backup a .original.mp4)

import { execFileSync } from 'node:child_process'
import { readdirSync, statSync, renameSync, existsSync, unlinkSync } from 'node:fs'
import { join, dirname, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ASSETS_DIR = join(__dirname, '..', 'src', 'assets')
const FFMPEG = ffmpegInstaller.path
const REPLACE = process.argv.includes('--replace')

const CRF = '28'           // 18 = casi sin pérdida, 28 = balanceado, 32 = peso mínimo
const MAX_LONG_SIDE = 720  // límite del lado más largo (los videos van en grids chicos)
const PRESET = 'medium'    // slow = mejor compresión pero más lento

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const s = statSync(full)
    if (s.isDirectory()) out.push(...walk(full))
    else if (extname(entry).toLowerCase() === '.mp4' && !entry.endsWith('.optimized.mp4')) {
      out.push(full)
    }
  }
  return out
}

function fmt(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

const videos = walk(ASSETS_DIR)
console.log(`Encontrados ${videos.length} .mp4 en src/assets/\n`)

let totalBefore = 0
let totalAfter = 0
let processed = 0

for (const input of videos) {
  const sizeBefore = statSync(input).size
  const optimized = input.replace(/\.mp4$/i, '.optimized.mp4')

  // Si ya existe el .optimized.mp4, lo borramos para re-procesar
  if (existsSync(optimized)) unlinkSync(optimized)

  const rel = input.replace(ASSETS_DIR, 'src/assets').replace(/\\/g, '/')
  process.stdout.write(`▶ ${rel}  (${fmt(sizeBefore)})  ... `)

  try {
    // scale: limita el lado MÁS LARGO a MAX_LONG_SIDE, mantiene aspecto (par para libx264)
    const scaleFilter = `scale='if(gte(iw,ih),min(${MAX_LONG_SIDE},iw),-2)':'if(lt(iw,ih),min(${MAX_LONG_SIDE},ih),-2)'`

    execFileSync(FFMPEG, [
      '-y',
      '-i', input,
      '-vcodec', 'libx264',
      '-crf', CRF,
      '-preset', PRESET,
      '-vf', scaleFilter,
      '-movflags', '+faststart',
      // audio: AAC 96 kbps mono — mantiene audio audible con peso mínimo
      '-c:a', 'aac',
      '-b:a', '96k',
      '-ac', '1',
      optimized,
    ], { stdio: ['ignore', 'ignore', 'pipe'] })

    const sizeAfter = statSync(optimized).size

    if (sizeAfter >= sizeBefore) {
      console.log(`saltado (output ${fmt(sizeAfter)} >= original)`)
      unlinkSync(optimized)
      continue
    }

    const pct = Math.round((1 - sizeAfter / sizeBefore) * 100)
    console.log(`${fmt(sizeAfter)}  (-${pct}%)`)

    totalBefore += sizeBefore
    totalAfter += sizeAfter
    processed++

    if (REPLACE) {
      const backup = input.replace(/\.mp4$/i, '.original.mp4')
      if (!existsSync(backup)) renameSync(input, backup)
      else unlinkSync(input)
      renameSync(optimized, input)
    }
  } catch (err) {
    console.log('ERROR')
    console.error(err.message)
  }
}

console.log(`\n✓ Procesados: ${processed}/${videos.length}`)
console.log(`  Antes:  ${fmt(totalBefore)}`)
console.log(`  Después: ${fmt(totalAfter)}`)
const totalPct = totalBefore > 0 ? Math.round((1 - totalAfter / totalBefore) * 100) : 0
console.log(`  Ahorro: ${fmt(totalBefore - totalAfter)} (-${totalPct}%)`)

if (!REPLACE) {
  console.log(`\nLos archivos quedaron como .optimized.mp4 — revisá la calidad`)
  console.log(`y para aplicarlos corré: node scripts/optimize-videos.mjs --replace`)
  console.log(`(los originales se guardan como .original.mp4)`)
}
