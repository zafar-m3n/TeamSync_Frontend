import { useQuery } from '@tanstack/react-query'
import { getShifts } from '@/services/shiftService'

export function useShifts({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['shifts'],
    queryFn: getShifts,
    select: (res) => res.data ?? [],
    enabled,
  })
}

const hhmm = (t) => (t ?? '').slice(0, 5)

export const shiftOption = (shift) => ({
  value: shift.id,
  label: `${shift.name} · ${hhmm(shift.startTime)}–${hhmm(shift.endTime)}`,
})
