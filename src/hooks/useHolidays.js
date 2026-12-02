import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday,
} from '@/services/holidayService'
import { toast } from '@/hooks/useToast'

export function useHolidays(year, enabled = true) {
  return useQuery({
    queryKey: ['holidays', year],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getHolidays(year),
    enabled,
    select: (res) => res.data ?? [],
  })
}

const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`

// "Holiday added · 3 leave requests adjusted · 1 absence cleared"
const describeImpact = (message, impact) =>
  [
    message,
    impact?.leaveRequestsAdjusted && `${count(impact.leaveRequestsAdjusted, 'leave request')} adjusted`,
    impact?.absencesCleared && `${count(impact.absencesCleared, 'absence')} cleared`,
  ]
    .filter(Boolean)
    .join(' · ')

// Holiday changes can move leave balances and day counts, so those refresh too.
// Errors with field details are shown on the form instead of a toast.
const useHolidayMutation = (mutationFn, message) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (res) => {
      for (const queryKey of [['holidays'], ['leave-requests'], ['leave-balances']]) {
        qc.invalidateQueries({ queryKey })
      }
      toast.success(describeImpact(message, res?.data?.impact))
    },
    onError: (error) => {
      if (!error.details?.length) toast.error(error.message)
    },
  })
}

export const useCreateHoliday = () => useHolidayMutation(createHoliday, 'Holiday added')
export const useUpdateHoliday = () =>
  useHolidayMutation(({ id, data }) => updateHoliday(id, data), 'Holiday updated')
export const useDeleteHoliday = () => useHolidayMutation(deleteHoliday, 'Holiday deleted')
