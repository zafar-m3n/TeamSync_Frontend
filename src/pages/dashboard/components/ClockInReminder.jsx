import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'
import { useAuth } from '@/store/useAuth'
import { useClockIn, useClockStatus } from '@/hooks/useClock'

// Checked again every minute, so the banner appears once the shift starts.
const REFRESH_MS = 60 * 1000

// "You haven't clocked in today". The server decides when it applies (shift, working day,
// holiday, leave, shift start, no clock-in yet). It can't be dismissed; clocking in hides it.
export default function ClockInReminder() {
  const { user, can } = useAuth()
  // Only people with an employee record clock in (Admin has none).
  const enabled = can('attendance', 'clock') && user.employeeId != null
  const { data: status } = useClockStatus(enabled, { refetchInterval: REFRESH_MS })
  const clockIn = useClockIn()

  if (!enabled || !status?.shouldClockIn) return null

  return (
    <div
      role="region"
      aria-label="Clock-in reminder"
      className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3"
    >
      <Icon icon="lucide:alarm-clock" width="20" height="20" aria-hidden className="shrink-0 text-warning" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg">You haven&rsquo;t clocked in today</p>
        {status.shift?.startTime && (
          <p className="text-cell text-fg-muted">
            {status.shift.name} started at {status.shift.startTime.slice(0, 5)}.
          </p>
        )}
      </div>
      <Button size="sm" isLoading={clockIn.isPending} onClick={() => clockIn.mutate()}>
        <Icon icon="lucide:log-in" width="14" height="14" aria-hidden />
        Clock in
      </Button>
    </div>
  )
}
