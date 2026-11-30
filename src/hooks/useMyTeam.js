import { useQuery } from '@tanstack/react-query'
import { getMyTeam } from '@/services/employeeService'

export function useMyTeam({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['employees', 'team'],
    enabled,
    queryFn: getMyTeam,
    select: (res) => res.data ?? [],
  })
}
