import { Icon } from '@iconify/react'
import Table from '@/components/ui/Table'
import { useRoles } from '@/hooks/useRoles'
import Value from '@/components/ui/Value'

const columns = [
  {
    key: 'name',
    header: 'Name',
    className: 'whitespace-nowrap',
    render: (role) => (
      <span className="inline-flex items-center gap-2 font-medium text-fg">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-50 text-brand-700">
          <Icon icon="lucide:shield" width="14" height="14" aria-hidden />
        </span>
        {role.name}
      </span>
    ),
  },
  { key: 'description', header: 'Description', className: 'text-fg-muted', render: (r) => <Value value={r.description} /> },
  { key: 'userCount', header: 'Users', align: 'right', className: 'tabular-nums' },
]

// The four built-in roles. They are fixed in code, so this list is view-only.
export default function RolesTab() {
  const { data: roles = [], isLoading, isFetching, isError, error, refetch } = useRoles()

  return (
    <div className="space-y-4">
      <p className="text-cell text-fg-muted">TeamSync has four fixed roles. Change someone&rsquo;s role from their employee record.</p>
      <Table
        caption="Roles"
        columns={columns}
        rows={roles}
        isLoading={isLoading}
        isFetching={isFetching}
        error={isError ? error : null}
        onRetry={() => refetch()}
        emptyIcon="lucide:shield"
        emptyMessage="No roles found"
      />
    </div>
  )
}
