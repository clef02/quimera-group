/** Convierte un texto en un id/ancla estable (sin acentos ni símbolos). */
export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** Extrae los subtítulos de nivel 2 (## ) de un cuerpo markdown para el índice. */
export const extractHeadings = (markdown: string): { id: string; text: string }[] =>
  markdown
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('## '))
    .map((l) => l.slice(3))
    .map((text) => ({ id: slugify(text), text }))
