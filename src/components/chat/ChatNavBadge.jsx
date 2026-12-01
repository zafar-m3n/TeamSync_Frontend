import clsx from 'clsx'
import { useChatUnreadTotal } from '@/hooks/useChat'
import { unreadBadgeText } from '@/components/chat/chatFormat'

// Unread chat count for the Messages sidebar item. Collapsed sidebar: a dot on the icon.
export default function ChatNavBadge({ collapsed = false }) {
  const unread = useChatUnreadTotal()
  if (!unread) return null
  return (
    <>
      <span className="sr-only">, {unread} unread</span>
      <span
        aria-hidden
        className={clsx(
          'flex items-center justify-center rounded-full bg-danger-solid font-semibold leading-none text-white tabular-nums',
          collapsed
            ? 'absolute right-2.5 top-1.5 h-2.5 w-2.5 ring-2 ring-ink'
            : 'ml-auto h-[18px] min-w-[18px] shrink-0 px-1 text-[10px]',
        )}
      >
        {!collapsed && unreadBadgeText(unread)}
      </span>
    </>
  )
}
