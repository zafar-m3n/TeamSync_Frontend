import { useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import Table from '@/components/ui/Table'
import IconButton from '@/components/ui/IconButton'
import FormField from '@/components/form/FormField'
import { useListFilters } from '@/hooks/useListFilters'
import EmployeeSearchSelect from '@/components/form/EmployeeSearchSelect'
import { useAllGoals } from '@/hooks/useAllGoals'
import { useAuth } from '@/store/useAuth'
import { canDeleteGoal, canManageGoalFor } from '@/lib/permissions'
import GoalFormModal from '@/pages/goals/components/GoalFormModal'
import RecordActualModal from '@/pages/goals/components/RecordActualModal'
import DeleteGoalModal from '@/pages/goals/components/DeleteGoalModal'
import { goalColumns } from '@/pages/goals/utils/goalColumns'

const LIMIT = 10
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2, CURRENT_YEAR - 3]
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const YEAR_OPTIONS = [
  { value: '', label: 'Any year' },
  ...YEARS.map((y) => ({ value: String(y), label: String(y) })),
]
const MONTH_OPTIONS = [
  { value: '', label: 'Any month' },
  ...MONTHS.map((name, i) => ({ value: String(i + 1), label: name })),
]

// HR/Admin create, edit and record actuals for any employee except themselves (their own
// goals belong to their manager); with goals.delete they can remove any goal, their own included.
const columns = goalColumns({ withEmployee: true })

export default function AllGoalsPage() {
  const { filters, page, setFilter, setPage } = useListFilters({ employee: null, year: '', month: '' })
  const { employee, year, month } = filters
  const [formTarget, setFormTarget] = useState(undefined) // undefined = closed, null = create, record = edit
  const [actualTarget, setActualTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const { user, can } = useAuth()
  const canCreate = can('goals', 'create')
  const hasRowActions = can('goals', 'edit') || can('goals', 'record_actual') || can('goals', 'delete')

  const params = useMemo(
    () => ({
      page,
      limit: LIMIT,
      ...(employee ? { employeeId: employee.value } : {}),
      ...(year ? { year: Number(year) } : {}),
      // Month is only sent alongside a year — the backend ignores it otherwise.
      ...(year && month ? { month: Number(month) } : {}),
    }),
    [page, employee, year, month],
  )

  const { data, isLoading, isFetching, isError, error, refetch } = useAllGoals(params)
  const rows = data?.rows ?? []

  return (
    <div className="space-y-5">
      {canCreate && (
        <div className="flex justify-end">
          <Button variant="primary" onClick={() => setFormTarget(null)}>
            <Icon icon="lucide:plus" width={16} height={16} aria-hidden />
            New Goal
          </Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FormField label="Employee">
          <EmployeeSearchSelect value={employee} onChange={(opt) => setFilter('employee', opt ?? null)} placeholder="Any employee" />
        </FormField>
        <FormField label="Year">
          <Select
            options={YEAR_OPTIONS}
            value={YEAR_OPTIONS.find((o) => o.value === year) ?? null}
            onChange={(opt) => {
              setFilter('year', opt.value)
              if (!opt.value) setFilter('month', '')
            }}
          />
        </FormField>
        <FormField label="Month">
          <Select
            isDisabled={!year}
            options={MONTH_OPTIONS}
            value={MONTH_OPTIONS.find((o) => o.value === month) ?? null}
            onChange={(opt) => setFilter('month', opt.value)}
          />
        </FormField>
      </div>

      <Table
        caption="All goals"
        columns={columns}
        rows={rows}
        meta={data?.meta}
        onPageChange={setPage}
        isLoading={isLoading}
        isFetching={isFetching}
        loadingRows={LIMIT}
        error={isError ? error : null}
        onRetry={() => refetch()}
        emptyIcon="lucide:target"
        emptyMessage="No goals match these filters"
        rowActions={
          hasRowActions
            ? (goal) => (
                <>
                  {canManageGoalFor(user, goal.employee, 'edit') && (
                    <IconButton icon="lucide:pencil" label="Edit goal" variant="ghost" size="sm" onClick={() => setFormTarget(goal)} />
                  )}
                  {canManageGoalFor(user, goal.employee, 'record_actual') && (
                    <IconButton
                      icon="lucide:clipboard-check"
                      label="Record actual"
                      variant="ghost"
                      size="sm"
                      onClick={() => setActualTarget(goal)}
                    />
                  )}
                  {canDeleteGoal(user, goal) && (
                    <IconButton icon="lucide:trash-2" label="Delete goal" variant="ghost-danger" size="sm" onClick={() => setDeleteTarget(goal)} />
                  )}
                </>
              )
            : undefined
        }
      />

      {formTarget !== undefined && (
        <GoalFormModal key={formTarget?.id ?? 'new'} goal={formTarget} onClose={() => setFormTarget(undefined)} />
      )}

      {actualTarget && <RecordActualModal goal={actualTarget} onClose={() => setActualTarget(null)} />}

      {deleteTarget && (
        <DeleteGoalModal
          goal={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          // Step back when the last row on a later page goes.
          onDeleted={() => rows.length === 1 && page > 1 && setPage((p) => p - 1)}
        />
      )}
    </div>
  )
}
