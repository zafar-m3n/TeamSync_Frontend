import { useQuery } from '@tanstack/react-query'
import { getAssignTargets } from '@/services/trainingAssignmentService'

// Employees and departments the user may assign training to, scoped by the server.
export function useAssignTargets() {
  return useQuery({
    queryKey: ['training', 'assign-targets'],
    queryFn: getAssignTargets,
    select: (res) => res.data ?? { employees: [], departments: [] },
  })
}
