import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllTrainingAssignments } from '@/services/trainingAssignmentService'

export function useAllTrainingAssignments(params) {
  return useQuery({
    queryKey: ['training', 'all-assignments', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getAllTrainingAssignments(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
