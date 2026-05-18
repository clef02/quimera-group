import { lazy, Suspense, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { ChatBubble } from './ChatBubble'

const ChatPanel = lazy(() =>
  import('./ChatPanel').then((m) => ({ default: m.ChatPanel })),
)

export const ChatWidget = () => {
  const [open, setOpen] = useState(false)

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
