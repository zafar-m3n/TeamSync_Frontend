import { useEffect, useId, useState } from 'react'
import { Icon } from '@iconify/react'
import ConversationList from '@/components/chat/ConversationList'
import ChatThread from '@/components/chat/ChatThread'
import NewMessagePicker from '@/components/chat/NewMessagePicker'
import { unreadBadgeText } from '@/components/chat/chatFormat'
import { useChatUnreadTotal } from '@/hooks/useChat'
import Tooltip from '@/components/ui/Tooltip'

const OPEN_KEY = 'teamsync.chatWidget.open'

// Per tab; storage can be unavailable (private mode, blocked), so never let it break the app.
const readOpen = () => {
  try {
    return sessionStorage.getItem(OPEN_KEY) === '1'
  } catch {
    return false
  }
}
const writeOpen = (open) => {
  try {
    sessionStorage.setItem(OPEN_KEY, open ? '1' : '0')
  } catch {
    // ignore
  }
}

// Floating chat on every app page except /messages: a bubble with the unread total that opens
// a compact list → thread panel. Uses the same components and hooks as the Messages page.
export default function ChatWidget() {
  const [open, setOpen] = useState(readOpen)
  const [conversationId, setConversationId] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const unread = useChatUnreadTotal()
  const panelId = useId()

  const toggle = (next) => {
    setOpen(next)
    writeOpen(next)
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !pickerOpen && !document.querySelector('[role="dialog"]')) toggle(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, pickerOpen])

  const label = unread ? `Chat, ${unread} unread` : 'Chat'

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          id={panelId}
          aria-label="Chat"
          className="flex h-[min(32rem,calc(100dvh-10rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
        >
          {conversationId ? (
            <ChatThread key={conversationId} conversationId={conversationId} onBack={() => setConversationId(null)} compact />
          ) : (
            <ConversationList onSelect={setConversationId} onNew={() => setPickerOpen(true)} compact />
          )}
        </section>
      )}
      <Tooltip content={open ? 'Close chat' : 'Chat'} side="left">
        <button
          type="button"
          onClick={() => toggle(!open)}
          aria-label={open ? 'Close chat' : label}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-on-brand shadow-lg transition-transform duration-(--duration-fast) hover:scale-105 focus-visible:focus-ring active:scale-95"
        >
          <Icon icon={open ? 'lucide:x' : 'lucide:message-circle'} width="22" height="22" aria-hidden />
          {!open && unread > 0 && (
            <span
              aria-hidden
              className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-solid px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface tabular-nums"
            >
              {unreadBadgeText(unread)}
            </span>
          )}
        </button>
      </Tooltip>
      <NewMessagePicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onStarted={(id) => {
          setPickerOpen(false)
          setConversationId(id)
        }}
      />
    </div>
  )
}
