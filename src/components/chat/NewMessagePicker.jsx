import { useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import Modal from '@/components/ui/Modal'
import Avatar from '@/components/ui/Avatar'
import Spinner from '@/components/ui/Spinner'
import ErrorState from '@/components/ui/ErrorState'
import { useChatContacts, useStartConversation } from '@/hooks/useChat'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

// Search by name among the people the user may start a conversation with.
export default function NewMessagePicker({ isOpen, onClose, onStarted }) {
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim(), 250)
  const inputRef = useRef(null)
  const { data: contacts, isLoading, isError, error, refetch, isRefetching } = useChatContacts(debounced, isOpen)
  const start = useStartConversation()

  const close = () => {
    setSearch('')
    onClose()
  }

  const pick = (contact) =>
    start.mutate(contact.id, {
      onSuccess: (res) => {
        setSearch('')
        onStarted(res.data.id)
      },
    })

  let body
  if (isLoading) {
    body = (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    )
  } else if (isError) {
    body = <ErrorState compact message={error?.message} onRetry={() => refetch()} isRetrying={isRefetching} />
  } else if (!contacts?.length) {
    body = <p className="py-8 text-center text-cell text-fg-muted">{debounced ? `No one matches “${debounced}”.` : 'No one to message.'}</p>
  } else {
    body = (
      <ul className="-mx-2 flex max-h-80 flex-col gap-0.5 overflow-y-auto">
        {contacts.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => pick(c)}
              disabled={start.isPending}
              className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors duration-(--duration-fast) hover:bg-surface-hover focus-visible:focus-ring disabled:opacity-60"
            >
              <Avatar name={c.name} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-fg">{c.name}</span>
                <span className="truncate text-cell text-fg-muted">{c.role}</span>
              </span>
              {start.isPending && start.variables === c.id && <Spinner size="sm" />}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={close} title="New message" size="sm" initialFocusRef={inputRef}>
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Icon
            icon="lucide:search"
            width="16"
            height="16"
            aria-hidden
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-subtle"
          />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name"
            aria-label="Search people"
            className="h-9 w-full rounded-md border border-line-strong/50 bg-surface pl-8 pr-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus-visible:focus-ring"
          />
        </div>
        {body}
      </div>
    </Modal>
  )
}
