import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  uploadDocument,
  deleteTrainingDocument,
} from '@/services/trainingDocumentService'
import {
  bulkAssign,
  removeAssignment,
} from '@/services/trainingAssignmentService'
import { toast } from '@/hooks/useToast'

export function useUploadDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => uploadDocument(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['training'] })
      toast.success('Document uploaded')
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useDeleteTrainingDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteTrainingDocument(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['training'] })
      toast.success('Document deleted')
    },
    onError: (error) => toast.error(error.message),
  })
}

const MAX_NAMES = 5

const listNames = (skipped) => {
  const names = skipped.slice(0, MAX_NAMES).map((s) => s.name)
  const more = skipped.length - names.length
  return more > 0 ? `${names.join(', ')} +${more} more` : names.join(', ')
}

const announceBulkAssign = ({ created, skipped }) => {
  if (!skipped.length) {
    toast.success(`Assigned to ${created}`)
  } else if (!created) {
    toast.warning(`All already had it: ${listNames(skipped)}`)
  } else {
    toast.success(`Assigned to ${created} · ${skipped.length} already had it: ${listNames(skipped)}`)
  }
}

export function useBulkAssign() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => bulkAssign(data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['training'] })
      announceBulkAssign(res.data)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRemoveAssignment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => removeAssignment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['training'] })
      toast.success('Assignment removed')
    },
    onError: (error) => toast.error(error.message),
  })
}
