import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getEmployees, getNextEmployeeCode, createEmployee, deleteEmployee } from '@/services/employeeService'
import { toast } from '@/hooks/useToast'

export function useEmployees(params) {
  return useQuery({
    queryKey: ['employees', params],
    // Keep the current rows on screen while another page or filter loads.
    placeholderData: keepPreviousData,
    queryFn: () => getEmployees(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
  })
}

// Preview of the code the next new employee will get; the server assigns the real one on save.
export function useNextEmployeeCode({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['employees', 'next-code'],
    queryFn: getNextEmployeeCode,
    select: (res) => res.data?.employeeCode ?? '',
    enabled,
  })
}

export function useCreateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => createEmployee(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  })
}

export function useDeleteEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteEmployee(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
    // error.message is the backend's verbatim text (e.g. EMPLOYEE_HAS_REPORTS,
    // EMPLOYEE_IS_DEPARTMENT_HEAD), normalized by lib/axios.js — surface as-is.
    onError: (error) => toast.error(error.message),
  })
}
