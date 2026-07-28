import { Fragment, type ReactNode } from 'react'
import { slugify } from '../utils/markdown'
import { resolveImage } from '../lib/blogApi'

/** Detecta una línea que es solo una imagen markdown: ![alt](url) */
const IMG_LINE = /^!\[(.*?)\]\((.+?)\)$/

/** Renderiza **negritas** dentro de una línea de texto. */
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className='text-white font-semibold'>
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

/**
 * Renderiza el cuerpo de un artículo escrito en markdown ligero:
 *  - "## " → subtítulo de sección (con id para el índice)
 *  - "### " → sub-subtítulo
 *  - "- "  → items de lista (consecutivos)
 *  - "**texto**" → negrita inline
 *  - líneas sueltas → párrafos
 * Sin dependencias externas, seguro para el pre-render.
 */
export const ArticleBody = ({ markdown }: { markdown: string }) => {
  const lines = markdown.split('\n')
  const blocks: ReactNode[] = []
  let list: string[] = []
  let key = 0

  const flushList = () => {
    if (!list.length) return
    const items = [...list]
    blocks.push(
      <ul key={`ul-${key++}`} className='flex flex-col gap-3 my-6'>
        {items.map((it, j) => (
          <li key={j} className='flex items-start gap-3 text-white/70 text-base md:text-lg leading-relaxed'>
            <span className='w-1.5 h-1.5 rounded-full bg-[#83C400] mt-2.5 shrink-0'></span>
            <span>{renderInline(it)}</span>
          </li>
        ))}
      </ul>,
    )
    list = []
  }

  for (const raw of lines) {
    const line = raw.trim()

    if (!line || line === '---') {
      flushList()
      continue
    }

    if (line.startsWith('### ')) {
      flushList()
      blocks.push(
        <h3
          key={`h3-${key++}`}
          className='text-white title uppercase leading-tight mt-10 mb-3'
          style={{ fontSize: 'clamp(1.25rem, 2vw, 1.6rem)' }}
        >
          {line.slice(4)}
        </h3>,
      )
    } else if (line.startsWith('## ')) {
      flushList()
      const text = line.slice(3)
      blocks.push(
        <h2
          key={`h2-${key++}`}
          id={slugify(text)}
          className='text-white title uppercase leading-[0.95] mt-14 mb-4 scroll-mt-28'
          style={{ fontSize: 'clamp(1.6rem, 3vw, 2.5rem)' }}
        >
          {text}
        </h2>,
      )
    } else if (IMG_LINE.test(line)) {
      flushList()
      const m = line.match(IMG_LINE)!
      const alt = m[1]
      const src = m[2]
      blocks.push(
        <figure key={`img-${key++}`} className='my-8'>
          <img
            src={resolveImage(src)}
            alt={alt}
            loading='lazy'
            decoding='async'
            className='w-full rounded-2xl border border-white/10'
          />
          {alt && (
            <figcaption className='text-white/40 text-sm text-center mt-3'>{alt}</figcaption>
          )}
        </figure>,
      )
    } else if (line.startsWith('- ')) {
      list.push(line.slice(2))
    } else {
      flushList()
      const isBoldOnly = /^\*\*[^*]+\*\*$/.test(line)
      blocks.push(
        <p
          key={`p-${key++}`}
          className={`text-base md:text-lg leading-relaxed my-4 ${
            isBoldOnly ? 'text-white font-semibold mt-8' : 'text-white/70'
          }`}
        >
          {renderInline(line)}
        </p>,
      )
    }
  }
  flushList()

  return <div className='flex flex-col'>{blocks}</div>
}
