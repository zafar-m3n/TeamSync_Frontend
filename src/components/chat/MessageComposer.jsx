import { useLayoutEffect, useRef, useState } from 'react'
import IconButton from '@/components/ui/IconButton'
import { MAX_MESSAGE_LENGTH, useSendMessage } from '@/hooks/useChat'

const MAX_HEIGHT = 160

// Enter sends, Shift+Enter adds a new line. The draft stays if sending fails. ChatThread is
// keyed by conversation, so each conversation gets a fresh composer.
export default function MessageComposer({ conversationId, autoFocus = false }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)
  const send = useSendMessage(conversationId)

  useLayoutEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`
  }, [text])

  const trimmed = text.trim()
  const tooLong = trimmed.length > MAX_MESSAGE_LENGTH
  const canSend = trimmed.length > 0 && !tooLong && !send.isPending

  const submit = () => {
    if (!canSend) return
    send.mutate(trimmed, {
      onSuccess: () => {
        setText('')
        inputRef.current?.focus()
      },
    })
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex shrink-0 items-end gap-2 border-t border-line p-3"
    >
      <div className="min-w-0 flex-1">
        <label htmlFor={`composer-${conversationId}`} className="sr-only">
          Message
        </label>
        <textarea
          id={`composer-${conversationId}`}
          ref={inputRef}
          rows={1}
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Write a message…"
          aria-invalid={tooLong || undefined}
          className="block max-h-40 min-h-9 w-full resize-none rounded-md border border-line-strong/50 bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus-visible:focus-ring aria-invalid:border-danger"
        />
        {trimmed.length > MAX_MESSAGE_LENGTH - 200 && (
          <p className={tooLong ? 'mt-1 text-[11px] text-danger' : 'mt-1 text-[11px] text-fg-subtle'} aria-live="polite">
            {trimmed.length} / {MAX_MESSAGE_LENGTH}
          </p>
        )}
      </div>
      <IconButton type="submit" icon="lucide:send-horizontal" label="Send" variant="primary" size="md" disabled={!canSend} isLoading={send.isPending} />
    </form>
  )
}
