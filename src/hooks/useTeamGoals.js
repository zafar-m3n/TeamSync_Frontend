import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getTeamGoals } from '@/services/goalService'

export function useTeamGoals(params) {
  return useQuery({
    queryKey: ['goals', 'team', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getTeamGoals(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
