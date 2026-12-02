import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyUploads } from '@/services/trainingDocumentService'

export function useMyUploads(params) {
  return useQuery({
    queryKey: ['training', 'my-uploads', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getMyUploads(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
