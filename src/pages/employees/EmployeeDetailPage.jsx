import { useParams } from 'react-router-dom'
import { useEmployee } from '@/hooks/useEmployee'
import { useAuth } from '@/store/useAuth'
import Card from '@/components/ui/Card'
import ErrorState from '@/components/ui/ErrorState'
import { describeError } from '@/lib/errors'
import EmployeeDetailView from '@/pages/employees/components/EmployeeDetailView'
import EmployeeDetailSkeleton from '@/pages/employees/components/EmployeeDetailSkeleton'
import EmployeeLeaveBalances from '@/pages/employees/components/EmployeeLeaveBalances'
import { canViewLeaveBalance } from '@/pages/employees/utils/leaveBalanceAccess'

export default function EmployeeDetailPage() {
  const { employeeId } = useParams()
  const { user, can } = useAuth()
  const { data, isLoading, isError, error, refetch, isRefetching } = useEmployee(employeeId)

  const canEdit = can('employees', 'edit')
  const editHref = `/employees/${employeeId}/edit`

  if (isLoading) return <EmployeeDetailSkeleton />

  if (isError) {
    return (
      <Card>
        <ErrorState
          {...describeError(error, 'Could not load this employee.')}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      </Card>
    )
  }

  const isLimited = !Array.isArray(data?.documents)
  const showBalances = canViewLeaveBalance(user, can, data, isLimited)

  return (
    <EmployeeDetailView
      data={data}
      canEdit={canEdit}
      editHref={editHref}
      extra={showBalances && <EmployeeLeaveBalances employeeId={data.id} />}
    />
  )
}
