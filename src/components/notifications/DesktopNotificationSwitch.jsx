import { useId } from 'react'
import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'
import Switch from '@/components/ui/Switch'
import { useDesktopNotifications } from '@/hooks/useBrowserNotifications'

// Top of the bell dropdown: desktop pop-ups on/off for this browser.
export default function DesktopNotificationSwitch() {
  const { permission, enabled, request, setEnabled } = useDesktopNotifications()
  const hintId = useId()
  if (permission === 'unsupported') return null

  const blocked = permission === 'denied'

  return (
    <div className="border-b border-line bg-surface-subtle/60 px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-cell font-medium text-fg">
          <Icon icon="lucide:monitor" width="14" height="14" aria-hidden className="text-fg-muted" />
          Desktop notifications
        </span>
        {permission === 'default' ? (
          <Button size="sm" variant="secondary" onClick={request}>
            Turn on
          </Button>
        ) : (
          <Switch
            label="Desktop notifications"
            checked={!blocked && enabled}
            disabled={blocked}
            onChange={setEnabled}
            aria-describedby={blocked ? hintId : undefined}
          />
        )}
      </div>
      {blocked && (
        <p id={hintId} className="mt-1 text-xs text-fg-muted">
          Allow notifications for this site in your browser settings.
        </p>
      )}
    </div>
  )
}
