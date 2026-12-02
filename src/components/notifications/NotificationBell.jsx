import { useCallback, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@iconify/react'
import clsx from 'clsx'
import Popover from '@/components/ui/Popover'
import Spinner from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import NotificationItem from '@/components/notifications/NotificationItem'
import { useOpenNotification } from '@/components/notifications/useOpenNotification'
import {
  useMarkAllNotificationsRead,
  useNotificationEvents,
  useNotifications,
  useUnreadCount,
} from '@/hooks/useNotifications'
import Tooltip from '@/components/ui/Tooltip'
import DesktopNotificationSwitch from '@/components/notifications/DesktopNotificationSwitch'

const RECENT = { limit: 10 }

const badgeText = (count) => (count > 99 ? '99+' : String(count))

function RecentList({ onOpened }) {
  const { data, isLoading, isError, refetch } = useNotifications(RECENT)
  const open = useOpenNotification(onOpened)

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    )
  }
  if (isError) {
    return (
      <div className="px-4 py-6 text-center text-cell text-fg-muted">
        Couldn&apos;t load notifications.{' '}
        <button type="button" onClick={() => refetch()} className="font-medium text-brand-700 hover:underline focus-visible:focus-ring">
          Retry
        </button>
      </div>
    )
  }
  if (!data.rows.length) {
    return <EmptyState compact icon="lucide:bell" title="You're all caught up" message="New notifications will show up here." />
  }
  return (
    <ul className="max-h-[26rem] overflow-y-auto py-1">
      {data.rows.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            onClick={() => open(n)}
            className={clsx(
              'flex w-full px-3 py-2.5 text-left transition-colors duration-(--duration-fast) hover:bg-surface-hover focus:outline-none focus-visible:bg-surface-hover',
              !n.readAt && 'bg-brand-50/40',
            )}
          >
            <NotificationItem notification={n} compact />
          </button>
        </li>
      ))}
    </ul>
  )
}

// Topbar bell: unread badge, the 10 most recent, mark all read, View all.
export default function NotificationBell() {
  useNotificationEvents()
  const [open, setOpen] = useState(false)
  const anchorRef = useRef(null)
  const panelId = useId()
  const { data: unread = 0 } = useUnreadCount()
  const markAll = useMarkAllNotificationsRead()
  const close = useCallback(() => setOpen(false), [])

  const label = unread ? `Notifications, ${unread} unread` : 'Notifications'

  return (
    <div ref={anchorRef} className="relative">
      <Tooltip content="Notifications" side="bottom">
        <button
          type="button"
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-hover hover:text-fg focus-visible:focus-ring"
        >
          <Icon icon="lucide:bell" width="20" height="20" aria-hidden />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger-solid px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface tabular-nums"
            >
              {badgeText(unread)}
            </span>
          )}
        </button>
      </Tooltip>

      <Popover
        open={open}
        anchorRef={anchorRef}
        onClose={close}
        align="end"
        id={panelId}
        role="dialog"
        aria-label="Notifications"
        className="w-[min(24rem,calc(100vw-1rem))] overflow-hidden"
      >
        <DesktopNotificationSwitch />
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
          <p className="text-sm font-semibold text-fg">Notifications</p>
          <button
            type="button"
            onClick={() => markAll.mutate()}
            disabled={!unread || markAll.isPending}
            className="inline-flex items-center gap-1 rounded text-cell font-medium text-brand-700 hover:underline focus-visible:focus-ring disabled:pointer-events-none disabled:text-fg-subtle"
          >
            {markAll.isPending ? (
              <Spinner size="sm" label="Marking all as read" />
            ) : (
              <Icon icon="lucide:check-check" width="14" height="14" aria-hidden />
            )}
            Mark all as read
          </button>
        </div>
        <RecentList onOpened={close} />
        <div className="border-t border-line px-3 py-2 text-center">
          <Link
            to="/notifications"
            onClick={close}
            className="inline-block rounded text-cell font-medium text-brand-700 hover:underline focus-visible:focus-ring"
          >
            View all
          </Link>
        </div>
      </Popover>
    </div>
  )
}
