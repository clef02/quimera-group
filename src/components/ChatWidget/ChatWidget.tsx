import { lazy, Suspense, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { ChatBubble } from './ChatBubble'

const ChatPanel = lazy(() =>
  import('./ChatPanel').then((m) => ({ default: m.ChatPanel })),
)

// El bot solo se monta si VITE_ENABLE_CHAT === 'true'. En el deploy preview
// queda apagado: así no se exponen las API keys ni aparece un bot roto sin
// backend. Se reactiva cuando la API NestJS esté desplegada.
const CHAT_ENABLED = import.meta.env.VITE_ENABLE_CHAT === 'true'

export const ChatWidget = () => {
  const [open, setOpen] = useState(false)

  if (!CHAT_ENABLED) return null

  return (
    <>
      <AnimatePresence mode='wait'>
        {!open && <ChatBubble key='bubble' onClick={() => setOpen(true)} />}
        {open && (
          <Suspense key='panel' fallback={null}>
            <ChatPanel onClose={() => setOpen(false)} />
          </Suspense>
        )}
      </AnimatePresence>
    </>
  )
}
