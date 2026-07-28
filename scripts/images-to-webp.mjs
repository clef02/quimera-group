/**
 * Convierte los rasters de src/assets a WebP, y genera variantes responsive
 * de las imágenes marcadas como LCP.
 *
 * Se corre UNA vez, a mano: `node scripts/images-to-webp.mjs`. No es parte del
 * build — reescribe los archivos fuente y borra los originales (quedan en git).
 *
 * Los archivos de public/ (og-image, favicon, logo) NO se tocan: los consumen
 * redes sociales y navegadores que esperan PNG.
 */
import { readdirSync, statSync, unlinkSync, existsSync } from 'node:fs'
import { join, extname, dirname, basename } from 'node:path'
import sharp from 'sharp'

const ASSETS = 'src/assets'
const RASTER = new Set(['.png', '.jpg', '.jpeg'])

/** Imágenes above-the-fold que además necesitan variantes por ancho. */
const RESPONSIVE = {
  'src/assets/quimera.png': [640, 1024, 1536],
}

/**
 * Tope de ancho por carpeta. Sin esto se sirven imágenes mucho más grandes de
 * lo que se muestran: los logos de clientes se pintan a 112px de ancho y venían
 * a 1181px. Nunca agranda una imagen chica (withoutEnlargement).
 */
const MAX_WIDTH = [
  [/assets[\\/]logos[\\/]/, 256], // se muestran a 112px, 256 cubre pantallas retina
  [/.*/, 1600],
]

const maxWidthFor = (file) => {
  if (RESPONSIVE[file.replace(/\\/g, '/')]) return null // el hero conserva su resolución completa
  return MAX_WIDTH.find(([re]) => re.test(file))?.[1] ?? null
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })

const kb = (n) => Math.round(n / 1024)

const files = walk(ASSETS).filter((f) => RASTER.has(extname(f).toLowerCase()))

let before = 0
let after = 0
const grew = []

for (const file of files) {
  const originalSize = statSync(file).size
  const webp = join(dirname(file), basename(file, extname(file)) + '.webp')

  // Sin lossless: la calidad 82 es indistinguible a simple vista y pesa la mitad.
  const cap = maxWidthFor(file)
  const pipeline = sharp(file)
  if (cap) pipeline.resize({ width: cap, withoutEnlargement: true })
  await pipeline.webp({ quality: 82, effort: 5 }).toFile(webp)

  const newSize = statSync(webp).size
  before += originalSize
  after += newSize
  if (newSize > originalSize) grew.push([file, originalSize, newSize])

  // Variantes responsive: el móvil no tiene por qué bajar 2278px de ancho.
  for (const width of RESPONSIVE[file.replace(/\\/g, '/')] ?? []) {
    const variant = join(dirname(file), `${basename(file, extname(file))}-${width}.webp`)
    await sharp(file).resize({ width }).webp({ quality: 82, effort: 5 }).toFile(variant)
    console.log(`  variante ${width}px -> ${basename(variant)} (${kb(statSync(variant).size)} KB)`)
  }

  unlinkSync(file)
  console.log(`${basename(file).padEnd(42)} ${String(kb(originalSize)).padStart(5)} KB -> ${String(kb(newSize)).padStart(5)} KB`)
}

console.log(`\n${files.length} imágenes convertidas`)
console.log(`antes: ${kb(before)} KB   después: ${kb(after)} KB   ahorro: ${kb(before - after)} KB (${Math.round((1 - after / before) * 100)}%)`)

if (grew.length) {
  console.log('\nOJO — estas pesan más en WebP que en el original:')
  for (const [f, o, n] of grew) console.log(`  ${f}  ${kb(o)} KB -> ${kb(n)} KB`)
}

// El .PNG en mayúsculas de algunos logos rompe el glob si queda suelto.
const leftovers = walk(ASSETS).filter((f) => /\.(png|jpg|jpeg)$/i.test(f))
if (leftovers.length) {
  console.log('\nQuedaron rasters sin convertir:')
  for (const f of leftovers) console.log('  ' + f)
}

if (!existsSync('public/og-image.png')) throw new Error('Se borró public/og-image.png — no debía tocarse.')
