import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllAttendance } from '@/services/attendanceService'

export function useAllAttendance(params) {
  return useQuery({
    queryKey: ['attendance', 'all', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getAllAttendance(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
