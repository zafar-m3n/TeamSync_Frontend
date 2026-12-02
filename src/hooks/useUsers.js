import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getUsers } from '@/services/userService'

export function useUsers(params) {
  return useQuery({
    queryKey: ['users', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getUsers(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
