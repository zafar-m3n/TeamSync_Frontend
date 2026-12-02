import { Icon } from '@iconify/react'
import clsx from 'clsx'
import Card from '@/components/ui/Card'
import Spinner from '@/components/ui/Spinner'
import Skeleton, { LoadingRegion } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import { describeError } from '@/lib/errors'
import { useHolidays } from '@/hooks/useHolidays'
import { formatHolidayRange } from '@/pages/holidays/utils/formatHolidayRange'

// Read-only list for anyone with holidays.view.
export default function HolidayList({ year }) {
  const { data: holidays = [], isLoading, isFetching, isError, error, refetch, isRefetching } = useHolidays(year)
  const refreshing = isFetching && !isLoading && !isError

  return (
    <Card
      padding="none"
      title={
        <span className="flex items-center gap-2">
          <Icon icon="lucide:party-popper" width="16" height="16" className="text-fg-muted" aria-hidden />
          Holidays in {year}
          {refreshing && <Spinner size="sm" label="Updating" className="text-fg-subtle" />}
        </span>
      }
    >
      {isLoading ? (
        <LoadingRegion label="Loading holidays" className="space-y-3 px-5 py-4">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-40" />
        </LoadingRegion>
      ) : isError ? (
        <ErrorState compact {...describeError(error, 'Could not load holidays.')} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : holidays.length === 0 ? (
        <EmptyState compact icon="lucide:calendar" message={`No holidays listed for ${year}.`} />
      ) : (
        <ul className={clsx('divide-y divide-line text-sm transition-opacity duration-(--duration-base)', refreshing && 'opacity-60')}>
          {holidays.map((h) => (
            <li key={h.id} className="flex flex-col gap-0.5 px-5 py-2.5">
              <span className="font-medium text-fg">{h.name}</span>
              <span className="tabular-nums text-fg-muted">{formatHolidayRange(h)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
