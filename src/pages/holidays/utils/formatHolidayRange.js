import { format } from 'date-fns'
import { parseYmd } from '@/components/form/DatePicker'
import { NOT_AVAILABLE } from '@/lib/display'

// Holiday dates are plain YYYY-MM-DD; parse locally so they never shift a day.
// Single day: "Thu, Mar 26, 2026". Range: "Mon, 30 Mar – Thu, 2 Apr 2026 · 4 days".
export const formatHolidayRange = (holiday) => {
  const start = parseYmd(holiday?.startDate)
  const end = parseYmd(holiday?.endDate)
  if (!start) return NOT_AVAILABLE
  if (!end || end.getTime() === start.getTime()) return format(start, 'EEE, PP')
  const startFormat = start.getFullYear() === end.getFullYear() ? 'EEE, d MMM' : 'EEE, d MMM yyyy'
  const days = Math.round((end - start) / 86_400_000) + 1
  return `${format(start, startFormat)} – ${format(end, 'EEE, d MMM yyyy')} · ${days} days`
}
