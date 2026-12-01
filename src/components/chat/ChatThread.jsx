import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import clsx from 'clsx'
import Avatar from '@/components/ui/Avatar'
import IconButton from '@/components/ui/IconButton'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Spinner from '@/components/ui/Spinner'
import MessageComposer from '@/components/chat/MessageComposer'
import { formatDayLabel, formatMessageTime, isNewDay } from '@/components/chat/chatFormat'
import { useConversation, useDeleteMessage, useMarkConversationRead, useMessages } from '@/hooks/useChat'
import { useDocumentVisible } from '@/hooks/useDocumentVisible'
import { useAuth } from '@/store/useAuth'
import { setChatViewing } from '@/lib/socket'

const LOAD_MORE_AT = 80
const NEAR_BOTTOM = 120

function ReadOnlyBanner({ active }) {
  return (
    <div role="status" className="flex shrink-0 items-center gap-2 border-t border-line bg-surface-subtle px-4 py-3 text-cell text-fg-muted">
      <Icon icon="lucide:lock" width="14" height="14" aria-hidden />
      {active ? "You can't send messages in this conversation." : 'No longer active. This conversation is read-only.'}
    </div>
  )
}

function MessageBubble({ message, mine, seen, onDelete }) {
  return (
    <li className={clsx('group flex flex-col', mine ? 'items-end' : 'items-start')}>
      <div className={clsx('flex max-w-[85%] items-center gap-1', mine && 'flex-row-reverse')}>
        <div
          className={clsx(
            'whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm [overflow-wrap:anywhere]',
            mine ? 'rounded-br-md bg-brand-600 text-on-brand' : 'rounded-bl-md bg-surface-subtle text-fg',
          )}
        >
          {message.body}
        </div>
        {mine && (
          <IconButton
            icon="lucide:trash-2"
            label="Delete message"
            variant="ghost-danger"
            onClick={() => onDelete(message)}
            className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
          />
        )}
      </div>
      <span className="mt-0.5 px-1 text-[11px] tabular-nums text-fg-subtle">
        {formatMessageTime(message.createdAt)}
        {seen && <span className="ml-1.5 font-medium text-brand-700">· Seen</span>}
      </span>
    </li>
  )
}

// One conversation: header, history (older pages load on scroll up), composer or the
// read-only banner. Shared by the Messages page and the floating widget; render it with
// key={conversationId} so scroll state starts fresh per conversation.
export default function ChatThread({ conversationId, onBack, backClassName, compact = false }) {
  const { user } = useAuth()
  const { data: conversation, isLoading: listLoading } = useConversation(conversationId)
  const { messages, isLoading, isError, error, refetch, isRefetching, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useMessages(conversation ? conversationId : null)
  const markRead = useMarkConversationRead()
  const remove = useDeleteMessage()
  const visible = useDocumentVisible()
  const [toDelete, setToDelete] = useState(null)

  const scrollRef = useRef(null)
  const restoreFrom = useRef(null)
  const nearBottom = useRef(true)
  const lastId = useRef(null)
  const lastMarked = useRef(null)

  const latest = messages[messages.length - 1]
  const myLast = [...messages].reverse().find((m) => m.senderId === user.id)

  // Keep the view steady when older messages load above, and follow new ones at the bottom.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (restoreFrom.current != null) {
      el.scrollTop += el.scrollHeight - restoreFrom.current
      restoreFrom.current = null
    } else if (latest && latest.id !== lastId.current && (lastId.current == null || nearBottom.current || latest.senderId === user.id)) {
      el.scrollTop = el.scrollHeight
    }
    lastId.current = latest?.id ?? null
  }, [messages.length, latest, user.id])

  const loadOlder = () => {
    if (!hasNextPage || isFetchingNextPage) return
    restoreFrom.current = scrollRef.current?.scrollHeight ?? null
    fetchNextPage()
  }

  // A short first page may not scroll at all: keep loading until it does.
  useEffect(() => {
    const el = scrollRef.current
    if (el && hasNextPage && !isFetchingNextPage && el.scrollHeight <= el.clientHeight) loadOlder()
  })

  const onScroll = () => {
    const el = scrollRef.current
    nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM
    if (el.scrollTop < LOAD_MORE_AT) loadOlder()
  }

  // Tell the server what is open, so it skips bell items and marks new messages read.
  const viewingId = conversation && visible ? conversation.id : null
  useEffect(() => {
    setChatViewing(viewingId)
    return () => setChatViewing(null)
  }, [viewingId])

  // Reading happens while the thread is on screen in a visible tab.
  useEffect(() => {
    if (!conversation?.unreadCount || !latest || !visible || lastMarked.current === latest.id) return
    lastMarked.current = latest.id
    markRead.mutate({ conversationId: conversation.id, messageId: latest.id })
  }, [conversation?.unreadCount, conversation?.id, latest, visible, markRead])

  if (!conversation) {
    if (listLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      )
    }
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState icon="lucide:message-square-off" title="Conversation not found" message="It may have been removed, or the link is wrong." />
      </div>
    )
  }

  const other = conversation.otherUser
  const name = other?.name ?? 'Unknown'

  let body
  if (isLoading) {
    body = (
      <div className="flex h-full items-center justify-center">
        <Spinner />
      </div>
    )
  } else if (isError) {
    body = <ErrorState compact message={error?.message} onRetry={() => refetch()} isRetrying={isRefetching} />
  } else if (!messages.length) {
    body = (
      <div className="flex h-full items-center justify-center">
        <EmptyState compact icon="lucide:messages-square" title={`Say hello to ${name}`} message="Messages you send appear here." />
      </div>
    )
  } else {
    body = (
      <>
        {isFetchingNextPage && (
          <div className="flex justify-center py-2">
            <Spinner size="sm" />
          </div>
        )}
        <ol aria-label={`Messages with ${name}`} className="flex flex-col gap-2">
          {messages.map((m, i) => (
            <Fragment key={m.id}>
              {isNewDay(m, messages[i - 1]) && (
                <li aria-hidden className="my-2 flex items-center gap-3 text-[11px] font-medium text-fg-subtle">
                  <span className="h-px flex-1 bg-line" />
                  {formatDayLabel(m.createdAt)}
                  <span className="h-px flex-1 bg-line" />
                </li>
              )}
              <MessageBubble
                message={m}
                mine={m.senderId === user.id}
                seen={m.id === myLast?.id && (conversation.otherLastReadMessageId ?? 0) >= m.id}
                onDelete={setToDelete}
              />
            </Fragment>
          ))}
        </ol>
      </>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className={clsx('flex shrink-0 items-center gap-2 border-b border-line', compact ? 'px-2 py-2' : 'px-4 py-3')}>
        {onBack && (
          <IconButton
            icon="lucide:arrow-left"
            label="Back to conversations"
            variant="ghost"
            onClick={onBack}
            className={backClassName}
          />
        )}
        <Avatar name={name} className={clsx(other && !other.active && 'opacity-60')} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">{name}</p>
          <p className="truncate text-[11px] text-fg-muted">{other && !other.active ? 'No longer active' : other?.role}</p>
        </div>
      </header>
      <div ref={scrollRef} onScroll={onScroll} className={clsx('min-h-0 flex-1 overflow-y-auto', compact ? 'p-3' : 'p-4')}>
        {body}
      </div>
      {conversation.readOnly ? (
        <ReadOnlyBanner active={other?.active} />
      ) : (
        <MessageComposer conversationId={conversation.id} autoFocus={!compact} />
      )}
      <ConfirmDialog
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={() => remove.mutate(toDelete, { onSuccess: () => setToDelete(null) })}
        title="Delete message?"
        message="It will be removed for both of you. This can't be undone."
        confirmLabel="Delete"
        isLoading={remove.isPending}
      />
    </div>
  )
}
