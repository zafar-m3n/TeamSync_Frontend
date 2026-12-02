import { Icon } from '@iconify/react'
import Table from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Checkbox from '@/components/ui/Checkbox'
import Pagination from '@/components/ui/Pagination'
import EmploymentStatusBadge from '@/pages/employees/components/EmploymentStatusBadge'
import { MobileCard, MobileListState, NameCell, RowActions } from '@/pages/employees/list/EmployeeListParts'
import { LIMIT, allColumns } from '@/pages/employees/list/employeeListConfig'
import Value from '@/components/ui/Value'

const EMPTY_MESSAGE = 'No employees yet — add your first employee'

// Row checkbox; clicks stay off the row, which opens the employee.
function SelectBox({ selection, emp }) {
  return (
    <span onClick={(e) => e.stopPropagation()} className="inline-flex">
      <Checkbox
        checked={selection.isSelected(emp.id)}
        onChange={() => selection.toggle(emp)}
        aria-label={`Select ${emp.fullName}`}
      />
    </span>
  )
}

// Table on desktop, cards on mobile. deleteHandlerFor(emp) returns a handler or null.
// `selection` (optional) adds row checkboxes; the header box covers the current page.
export default function EmployeeTable({ rows, meta, onPageChange, isLoading, isFetching, error, onRetry, navigate, deleteHandlerFor, selection }) {
  const columns = selection
    ? [
        {
          key: 'select',
          headerClassName: 'w-10',
          header: (
            <Checkbox
              checked={selection.allSelected(rows)}
              onChange={() => selection.togglePage(rows)}
              disabled={rows.length === 0}
              aria-label="Select everyone on this page"
            />
          ),
        },
        ...allColumns,
      ]
    : allColumns
  const newButton = (
    <Button variant="primary" size="sm" onClick={() => navigate('new')}>
      <Icon icon="lucide:plus" width="14" height="14" aria-hidden />
      New Employee
    </Button>
  )

  return (
    <>
      <div className="hidden md:block">
        <Table
          caption="Employees"
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          isFetching={isFetching}
          loadingRows={LIMIT}
          error={error}
          onRetry={onRetry}
          meta={meta}
          onPageChange={onPageChange}
          emptyMessage={EMPTY_MESSAGE}
          emptyIcon="lucide:users"
          emptyAction={newButton}
          renderRow={(emp) => (
            <tr
              key={emp.id}
              onClick={() => navigate(String(emp.id))}
              className="cursor-pointer border-b border-line transition-colors duration-(--duration-fast) last:border-0 hover:bg-surface-subtle"
            >
              {selection && (
                <td className="py-2.5 pl-4 pr-0">
                  <SelectBox selection={selection} emp={emp} />
                </td>
              )}
              <td className="px-4 py-2.5">
                <NameCell name={emp.fullName} />
              </td>
              <td className="px-4 py-2.5 tabular-nums text-fg-muted"><Value value={emp.employeeCode} /></td>
              <td className="px-4 py-2.5 text-fg">
                {emp.department?.name ? <Badge tone="neutral">{emp.department.name}</Badge> : <Value />}
              </td>
              <td className="px-4 py-2.5 text-fg"><Value value={emp.designation} /></td>
              <td className="px-4 py-2.5">
                <EmploymentStatusBadge status={emp.employmentStatus} />
              </td>
              <td className="px-4 py-2.5 text-fg">
                {emp.shift?.name ? <Badge tone="neutral">{emp.shift.name}</Badge> : <Value />}
              </td>
              <td className="px-4 py-2">
                <RowActions empId={emp.id} navigate={navigate} className="justify-end" onDelete={deleteHandlerFor(emp)} />
              </td>
            </tr>
          )}
        />
      </div>

      <div className="space-y-3 md:hidden">
        <MobileListState
          isLoading={isLoading}
          isFetching={isFetching}
          error={error}
          onRetry={onRetry}
          rows={rows}
          emptyMessage={EMPTY_MESSAGE}
          emptyAction={newButton}
        />
        {!isLoading &&
          !error &&
          rows.map((emp) => (
            <MobileCard key={emp.id} onOpen={() => navigate(String(emp.id))}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {selection && <SelectBox selection={selection} emp={emp} />}
                  <Avatar name={emp.fullName} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-fg"><Value value={emp.fullName} /></p>
                    <p className="truncate text-xs text-fg-muted"><Value value={emp.employeeCode} /></p>
                  </div>
                </div>
                <RowActions empId={emp.id} navigate={navigate} onDelete={deleteHandlerFor(emp)} />
              </div>
              <div className="mt-3 space-y-2">
                <p className="text-sm text-fg"><Value value={emp.designation} /></p>
                {(emp.employmentStatus || emp.department?.name || emp.shift?.name) && (
                  <div className="flex flex-wrap gap-2">
                    <EmploymentStatusBadge status={emp.employmentStatus} />
                    {emp.department?.name && <Badge tone="neutral">{emp.department.name}</Badge>}
                    {emp.shift?.name && <Badge tone="neutral">{emp.shift.name}</Badge>}
                  </div>
                )}
              </div>
            </MobileCard>
          ))}
        {!isLoading && !error && rows.length > 0 && meta && <Pagination meta={meta} onPageChange={onPageChange} />}
      </div>
    </>
  )
}
