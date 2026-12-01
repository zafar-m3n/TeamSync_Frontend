import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createShift,
  updateShift,
  deleteShift,
  previewShiftAssignment,
  createShiftAssignment,
} from '@/services/shiftService'
import { toast } from '@/hooks/useToast'

// Counts for a bulk assignment; `target` is null until one is fully picked.
export function useShiftAssignmentPreview(shiftId, target) {
  return useQuery({
    queryKey: ['shifts', shiftId, 'assignment-preview', target],
    queryFn: () => previewShiftAssignment(shiftId, target),
    select: (res) => res.data,
    enabled: Boolean(shiftId && target),
    staleTime: 0,
    placeholderData: (previous) => previous,
  })
}

export function useAssignShiftBulk() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ shiftId, target, mode }) => createShiftAssignment(shiftId, target, mode),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] })
      qc.invalidateQueries({ queryKey: ['shifts'] })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useCreateShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => createShift(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shifts'] })
      toast.success('Shift created')
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useUpdateShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateShift(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shifts'] })
      toast.success('Shift updated')
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useDeleteShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteShift(id),
    onSuccess: () => {
      // Also refreshes the shift pickers, which read the same list.
      qc.invalidateQueries({ queryKey: ['shifts'] })
      toast.success('Shift deleted')
    },
    // SHIFT_HAS_EMPLOYEES: the backend message carries the count.
    onError: (error) => toast.error(error.message),
  })
}
