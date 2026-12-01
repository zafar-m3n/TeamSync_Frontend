import { Icon } from '@iconify/react'
import clsx from 'clsx'
import { formatDistanceToNowStrict } from 'date-fns'

const TYPE_ICONS = {
  leave_submitted: 'lucide:calendar-days',
  leave_approved: 'lucide:calendar-check',
  leave_rejected: 'lucide:calendar-x',
  leave_cancelled: 'lucide:calendar-x',
  training_assigned: 'lucide:graduation-cap',
  shift_changed: 'lucide:clock',
  goal_created: 'lucide:target',
  goal_updated: 'lucide:target',
  goal_progress: 'lucide:target',
}

function timeAgo(value) {
  return value ? formatDistanceToNowStrict(new Date(value), { addSuffix: true }) : ''
}

// Icon, title, body, age and unread dot. A grouped notification shows its count.
export default function NotificationItem({ notification: n, compact = false }) {
  const unread = !n.readAt
  return (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <span
        className={clsx(
          'mt-0.5 flex shrink-0 items-center justify-center rounded-full',
          compact ? 'h-8 w-8' : 'h-9 w-9',
          unread ? 'bg-brand-50 text-brand-700' : 'bg-surface-subtle text-fg-subtle',
        )}
      >
        <Icon icon={TYPE_ICONS[n.type] ?? 'lucide:bell'} width={16} height={16} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className={clsx('min-w-0 flex-1 text-sm', unread ? 'font-semibold text-fg' : 'font-medium text-fg-muted', compact && 'truncate')}>
            {n.title}
            {n.count > 1 && (
              <span className="ml-1.5 rounded-full bg-surface-subtle px-1.5 py-0.5 align-middle text-xs font-medium text-fg-muted tabular-nums">
                {n.count}
              </span>
            )}
          </p>
          {unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
        </div>
        {n.body && <p className={clsx('text-cell text-fg-muted', compact ? 'line-clamp-2' : 'break-words')}>{n.body}</p>}
        <p className="mt-0.5 text-xs text-fg-subtle">
          <time dateTime={n.updatedAt} title={new Date(n.updatedAt).toLocaleString()}>
            {timeAgo(n.updatedAt)}
          </time>
        </p>
      </div>
    </div>
  )
}
