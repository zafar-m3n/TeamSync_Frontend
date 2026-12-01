import { useState } from 'react'
import clsx from 'clsx'
import Card from '@/components/ui/Card'
import Tabs, { TabPanel } from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import Checkbox from '@/components/ui/Checkbox'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import Pagination from '@/components/ui/Pagination'
import Skeleton from '@/components/ui/Skeleton'
import NotificationItem from '@/components/notifications/NotificationItem'
import { useOpenNotification } from '@/components/notifications/useOpenNotification'
import {
  useDeleteNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from '@/hooks/useNotifications'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
]

function LoadingRows() {
  return (
    <ul aria-hidden className="divide-y divide-line">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="flex items-start gap-3 px-4 py-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [selected, setSelected] = useState(() => new Set())
  const [confirmIds, setConfirmIds] = useState(null)

  const params = { page, limit, ...(filter === 'unread' ? { status: 'unread' } : {}) }
  const { data, isLoading, isError, error, refetch, isRefetching } = useNotifications(params)
  const { data: unread = 0 } = useUnreadCount()
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const remove = useDeleteNotifications()
  const open = useOpenNotification()

  const rows = data?.rows ?? []
  // Only ids still on screen count as selected.
  const selectedIds = rows.filter((n) => selected.has(n.id)).map((n) => n.id)
  const allSelected = rows.length > 0 && selectedIds.length === rows.length

  const resetSelection = () => setSelected(new Set())
  const changeFilter = (key) => {
    setFilter(key)
    setPage(1)
    resetSelection()
  }
  const changePage = (next) => {
    setPage(next)
    resetSelection()
  }
  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((n) => n.id)))

  const confirmDelete = () =>
    remove.mutate(confirmIds, {
      onSuccess: () => {
        setConfirmIds(null)
        resetSelection()
        // Deleting the last rows of a later page would leave it empty.
        if (page > 1 && confirmIds.length >= rows.length) setPage(page - 1)
      },
    })

  let body
  if (isLoading) {
    body = <LoadingRows />
  } else if (isError) {
    body = <ErrorState compact message={error?.message} onRetry={() => refetch()} isRetrying={isRefetching} />
  } else if (!rows.length) {
    body = (
      <EmptyState
        icon="lucide:bell"
        title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
        message={filter === 'unread' ? "You're all caught up." : 'Leave, training, shift and goal updates will show up here.'}
      />
    )
  } else {
    body = (
      <ul className="divide-y divide-line">
        {rows.map((n) => (
          <li key={n.id} className={clsx('flex items-start gap-2 px-3 py-3 sm:px-4', !n.readAt && 'bg-brand-50/40')}>
            <Checkbox
              checked={selected.has(n.id)}
              onChange={() => toggle(n.id)}
              aria-label={`Select "${n.title}"`}
              className="mt-1.5"
            />
            <button
              type="button"
              onClick={() => open(n)}
              className="flex min-w-0 flex-1 rounded-md p-1 text-left transition-colors duration-(--duration-fast) hover:bg-surface-hover focus-visible:focus-ring"
            >
              <NotificationItem notification={n} />
            </button>
            <div className="flex shrink-0 items-center gap-1 pt-1">
              {!n.readAt && (
                <IconButton
                  icon="lucide:check"
                  label="Mark as read"
                  variant="ghost"
                  isLoading={markRead.isPending && markRead.variables === n.id}
                  onClick={() => markRead.mutate(n.id)}
                />
              )}
              <IconButton icon="lucide:trash-2" label="Delete" variant="ghost-danger" onClick={() => setConfirmIds([n.id])} />
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-5">
      <Tabs
        id="notifications"
        tabs={TABS.map((t) => (t.key === 'unread' && unread ? { ...t, label: `Unread (${unread})` } : t))}
        activeKey={filter}
        onChange={changeFilter}
      />
      <TabPanel id="notifications" activeKey={filter}>
        <Card padding="none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 py-2.5 sm:px-4">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={allSelected}
                onChange={toggleAll}
                disabled={!rows.length}
                aria-label={allSelected ? 'Clear selection' : 'Select all on this page'}
              />
              <span className="text-cell text-fg-muted tabular-nums">
                {selectedIds.length ? `${selectedIds.length} selected` : 'Select all'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.length > 0 && (
                <Button variant="danger" size="sm" onClick={() => setConfirmIds(selectedIds)}>
                  Delete selected
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => markAll.mutate()}
                disabled={!unread}
                isLoading={markAll.isPending}
              >
                Mark all as read
              </Button>
            </div>
          </div>
          {body}
        </Card>
        {data?.meta && data.meta.total > 0 && (
          <Pagination
            className="mt-4"
            meta={data.meta}
            onPageChange={changePage}
            onPageSizeChange={(size) => {
              setLimit(size)
              changePage(1)
            }}
          />
        )}
      </TabPanel>

      <ConfirmDialog
        isOpen={Boolean(confirmIds)}
        onClose={() => setConfirmIds(null)}
        onConfirm={confirmDelete}
        isLoading={remove.isPending}
        title={confirmIds?.length > 1 ? `Delete ${confirmIds.length} notifications?` : 'Delete notification?'}
        message="This can't be undone."
        confirmLabel="Delete"
      />
    </div>
  )
}
