import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllGoals } from '@/services/goalService'

export function useAllGoals(params) {
  return useQuery({
    queryKey: ['goals', 'all', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getAllGoals(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
