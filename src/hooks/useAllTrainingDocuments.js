import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllTrainingDocuments } from '@/services/trainingDocumentService'

export function useAllTrainingDocuments(params) {
  return useQuery({
    queryKey: ['training', 'all-documents', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getAllTrainingDocuments(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}
