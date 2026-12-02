import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllLeaveRequests } from '@/services/leaveRequestService'

export function useAllLeaveRequests(params) {
  return useQuery({
    queryKey: ['leave-requests', 'all', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getAllLeaveRequests(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
