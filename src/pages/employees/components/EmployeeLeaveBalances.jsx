import { useState } from 'react'
import { Icon } from '@iconify/react'
import clsx from 'clsx'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Table from '@/components/ui/Table'
import SetQuotaModal from '@/pages/leave/components/SetQuotaModal'
import { useLeaveBalance } from '@/hooks/useLeaveBalance'
import { useAuth } from '@/store/useAuth'

const columns = [
  { key: 'leaveTypeName', header: 'Leave type', className: 'font-medium' },
  {
    key: 'totalDays',
    header: 'Total',
    align: 'right',
    className: 'tabular-nums',
    render: (b) => (
      <span className="inline-flex items-center justify-end gap-2">
        {b.isOverride && <Badge tone="info" size="sm">Custom</Badge>}
        {b.totalDays}
      </span>
    ),
  },
  { key: 'usedDays', header: 'Used', align: 'right', className: 'tabular-nums' },
  { key: 'pendingDays', header: 'Pending', align: 'right', className: 'tabular-nums' },
  {
    key: 'remaining',
    header: 'Remaining',
    align: 'right',
    render: (b) => (
      <span className={clsx('tabular-nums font-semibold', b.remaining < 0 ? 'text-danger' : 'text-success')}>
        {b.remaining}
      </span>
    ),
  },
]

export default function EmployeeLeaveBalances({ employeeId }) {
  const { can } = useAuth()
  const year = new Date().getFullYear()
  const { data: balances = [], isLoading, isFetching, isError, error, refetch } = useLeaveBalance(employeeId, year)
  const [editing, setEditing] = useState(false)

  return (
    <Card
      padding="none"
      title={
        <span className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-700">
            <Icon icon="lucide:wallet" width="15" height="15" aria-hidden />
          </span>
          Leave balances ({year})
        </span>
      }
      actions={
        can('leave', 'set_quota') && (
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
            <Icon icon="lucide:pencil" width="14" height="14" aria-hidden />
            Edit
          </Button>
        )
      }
    >
      <Table
        caption={`Leave balances for ${year}`}
        columns={columns}
        rows={balances}
        getRowKey={(b) => b.leaveTypeId}
        isLoading={isLoading}
        isFetching={isFetching}
        error={isError ? error : null}
        onRetry={() => refetch()}
        loadingRows={2}
        emptyIcon="lucide:tags"
        emptyMessage="No leave types yet."
      />
      {editing && <SetQuotaModal employeeId={employeeId} year={year} onClose={() => setEditing(false)} />}
    </Card>
  )
}
