import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyLeaveRequests } from '@/services/leaveRequestService'

export function useMyLeaveRequests(params) {
  return useQuery({
    queryKey: ['leave-requests', 'me', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getMyLeaveRequests(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
