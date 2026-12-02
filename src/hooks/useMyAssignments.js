import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyAssignments } from '@/services/trainingAssignmentService'

export function useMyAssignments(params) {
  return useQuery({
    queryKey: ['training', 'my-assignments', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getMyAssignments(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
