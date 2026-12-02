import { useState } from 'react'
import { Icon } from '@iconify/react'
import clsx from 'clsx'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import { useConversations } from '@/hooks/useChat'
import { useAuth } from '@/store/useAuth'
import { formatListTime, unreadBadgeText } from '@/components/chat/chatFormat'
import Tooltip from '@/components/ui/Tooltip'

function LoadingRows() {
  return (
    <ul aria-hidden className="flex flex-col gap-1 p-2">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="flex items-center gap-3 px-2 py-2.5">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function ConversationRow({ conversation, selected, onSelect, myId }) {
  const { otherUser, lastMessage, unreadCount } = conversation
  const name = otherUser?.name ?? 'Unknown'
  const preview = lastMessage ? `${lastMessage.senderId === myId ? 'You: ' : ''}${lastMessage.body}` : 'No messages yet'
  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      aria-current={selected || undefined}
      aria-label={`${name}${unreadCount ? `, ${unreadCount} unread` : ''}`}
      className={clsx(
        'flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-left transition-colors duration-(--duration-fast) focus-visible:focus-ring',
        selected ? 'bg-brand-50' : 'hover:bg-surface-hover',
      )}
    >
      <Avatar name={name} size="md" className={clsx(otherUser && !otherUser.active && 'opacity-60')} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className={clsx('truncate text-sm text-fg', unreadCount ? 'font-semibold' : 'font-medium')}>{name}</span>
          <span className="shrink-0 text-[11px] tabular-nums text-fg-subtle">{formatListTime(conversation.lastActivityAt)}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          <span className={clsx('truncate text-cell', unreadCount ? 'text-fg' : 'text-fg-muted')}>
            {otherUser && !otherUser.active ? 'No longer active' : preview}
          </span>
          {unreadCount > 0 && (
            <span
              aria-hidden
              className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-none text-on-brand tabular-nums"
            >
              {unreadBadgeText(unreadCount)}
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

// Conversation list with a name filter and "New message". Shared by the Messages page and
// the floating widget.
export default function ConversationList({ selectedId, onSelect, onNew, compact = false }) {
  const { user } = useAuth()
  const { data: conversations, isLoading, isError, error, refetch, isRefetching } = useConversations()
  const [filter, setFilter] = useState('')

  const term = filter.trim().toLowerCase()
  const rows = (conversations ?? []).filter(
    (c) => !term || (c.otherUser?.name ?? '').toLowerCase().includes(term),
  )

  let body
  if (isLoading) body = <LoadingRows />
  else if (isError) body = <ErrorState compact message={error?.message} onRetry={() => refetch()} isRetrying={isRefetching} />
  else if (!conversations.length)
    body = (
      <EmptyState
        compact
        icon="lucide:message-square"
        title="No conversations yet"
        message="Start one with New message."
      />
    )
  else if (!rows.length) body = <p className="px-4 py-6 text-center text-cell text-fg-muted">No conversations match “{filter}”.</p>
  else
    body = (
      <ul className="flex flex-col gap-0.5 p-2">
        {rows.map((c) => (
          <li key={c.id}>
            <ConversationRow conversation={c} selected={c.id === Number(selectedId)} onSelect={onSelect} myId={user.id} />
          </li>
        ))}
      </ul>
    )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={clsx('flex shrink-0 items-center gap-2 border-b border-line', compact ? 'p-2' : 'p-3')}>
        <div className="relative min-w-0 flex-1">
          <Icon
            icon="lucide:search"
            width="16"
            height="16"
            aria-hidden
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search"
            aria-label="Search conversations"
            className="h-9 w-full rounded-md border border-line-strong/50 bg-surface pl-8 pr-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus-visible:focus-ring"
          />
        </div>
        <Tooltip content="New message" disabled={!compact}>
          <Button size="sm" onClick={onNew} className="h-9 shrink-0" aria-label="New message">
            <Icon icon="lucide:square-pen" width="16" height="16" aria-hidden />
            {!compact && <span>New</span>}
          </Button>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
    </div>
  )
}
