import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyGoals } from '@/services/goalService'

export function useMyGoals(params) {
  return useQuery({
    queryKey: ['goals', 'me', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getMyGoals(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
