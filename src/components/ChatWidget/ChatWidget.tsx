import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { ChatBubble } from './ChatBubble'
import { ChatPanel } from './ChatPanel'

export const ChatWidget = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <AnimatePresence mode='wait'>
        {!open && <ChatBubble key='bubble' onClick={() => setOpen(true)} />}
        {open && <ChatPanel key='panel' onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  )
}
