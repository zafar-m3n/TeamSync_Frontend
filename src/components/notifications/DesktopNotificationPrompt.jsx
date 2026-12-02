import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'
import { useDesktopNotifications } from '@/hooks/useBrowserNotifications'

// Asks in-app before the browser's own prompt. Hidden after a choice; "Not now" hides it until the next login.
export default function DesktopNotificationPrompt() {
  const { shouldAsk, request, snooze } = useDesktopNotifications()
  if (!shouldAsk) return null
  return (
    <div
      role="region"
      aria-label="Desktop notifications"
      className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-brand-100 bg-brand-50 px-4 py-3"
    >
      <Icon icon="lucide:bell-ring" width="18" height="18" aria-hidden className="shrink-0 text-brand-700" />
      <p className="min-w-0 flex-1 text-cell text-fg">
        Get a desktop pop-up when a chat message arrives while TeamSync is in the background.
      </p>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="secondary" onClick={snooze}>
          Not now
        </Button>
        <Button size="sm" onClick={request}>
          Turn on desktop notifications
        </Button>
      </div>
    </div>
  )
}
