import { useState } from 'react'
import clsx from 'clsx'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import Spinner from '@/components/ui/Spinner'
import FormField from '@/components/form/FormField'
import EmployeeSearchSelect from '@/components/form/EmployeeSearchSelect'
import { useShifts, shiftOption } from '@/hooks/useShifts'
import { useDepartments } from '@/hooks/useDepartments'
import { useAssignShiftBulk, useShiftAssignmentPreview } from '@/hooks/useShift'
import { toast } from '@/hooks/useToast'

const TARGETS = [
  { value: 'employees', label: 'Employees' },
  { value: 'department', label: 'Department' },
  { value: 'manager', label: "Manager's team" },
]

const MODES = [
  { value: 'replace', label: 'Replace their shift', hint: 'Everyone ends up on this shift.' },
  { value: 'unassigned_only', label: 'Only people without a shift', hint: 'People on another shift keep it.' },
]

const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`

function ChoiceGroup({ label, name, options, value, onChange }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-fg">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={clsx(
              'flex cursor-pointer flex-col rounded-md border px-3 py-2 text-sm transition-colors duration-(--duration-fast) has-focus-visible:shadow-(--focus-ring)',
              value === o.value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line-strong text-fg hover:border-fg-muted',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="font-medium">{o.label}</span>
            {o.hint && <span className="text-xs text-fg-muted">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function toTarget(type, { employees, departmentId, manager }) {
  if (type === 'employees') return employees.length ? { employeeIds: employees.map((e) => e.value) } : null
  if (type === 'department') return departmentId ? { departmentId } : null
  return manager ? { managerId: manager.value } : null
}

function PreviewCounts({ preview, isLoading }) {
  if (!preview) {
    return isLoading ? (
      <div className="flex items-center gap-2 text-fg-muted">
        <Spinner size="sm" /> Counting…
      </div>
    ) : null
  }
  const rows = [
    ['Without a shift', preview.withoutShift],
    ['On another shift', preview.onOtherShift],
    ['Already on this shift', preview.alreadyOnShift],
  ]
  return (
    <div className={clsx('rounded-md border border-line bg-surface-subtle/60 p-3', isLoading && 'opacity-60')} aria-live="polite">
      <p className="font-medium text-fg">{people(preview.total)} in this selection</p>
      <dl className="mt-2 grid grid-cols-3 gap-2">
        {rows.map(([label, n]) => (
          <div key={label}>
            <dt className="text-xs text-fg-muted">{label}</dt>
            <dd className="text-base font-semibold tabular-nums text-fg">{n}</dd>
          </div>
        ))}
      </dl>
      {preview.excluded > 0 && (
        <p className="mt-2 text-xs text-fg-muted">
          {people(preview.excluded)} you selected won&rsquo;t be changed: they have left or were removed.
        </p>
      )}
    </div>
  )
}

/**
 * Bulk shift assignment. Opened from a shift (`shift` preset) or from the Employees
 * list (`initialEmployees` preset, as { value, label } options). Counts come from the
 * same server resolver the assignment uses.
 */
export default function AssignShiftDialog({ shift = null, initialEmployees = null, onClose, onAssigned }) {
  const fromList = Boolean(initialEmployees)
  const [shiftId, setShiftId] = useState(shift?.id ?? null)
  const [type, setType] = useState('employees')
  const [employees, setEmployees] = useState(initialEmployees ?? [])
  const [departmentId, setDepartmentId] = useState(null)
  const [manager, setManager] = useState(null)
  const [mode, setMode] = useState(null)

  const { data: shifts = [], isLoading: shiftsLoading } = useShifts({ enabled: !shift })
  const { data: deptData } = useDepartments({ page: 1, limit: 200 })
  const shiftOptions = shifts.map(shiftOption)
  const departmentOptions = (deptData?.rows ?? []).map((d) => ({ value: d.id, label: d.name }))

  const target = toTarget(type, { employees, departmentId, manager })
  const { data: preview, isFetching, isError } = useShiftAssignmentPreview(shiftId, target)
  const assign = useAssignShiftBulk()

  const current = preview && !isFetching && !isError ? preview : null
  const needsMode = Boolean(current?.onOtherShift)
  const effectiveMode = needsMode ? mode : 'replace'
  const willChange = !current || !effectiveMode
    ? 0
    : effectiveMode === 'unassigned_only'
      ? current.withoutShift
      : current.withoutShift + current.onOtherShift
  const canConfirm = Boolean(target && current && effectiveMode && willChange > 0 && !assign.isPending)

  const changeType = (next) => {
    setType(next)
    setMode(null)
  }

  const confirm = () => {
    assign.mutate(
      { shiftId, target, mode: effectiveMode },
      {
        onSuccess: (res) => {
          const { updated, skipped } = res.data
          toast.success(
            `Shift assigned to ${people(updated)}${skipped ? `, ${skipped} left unchanged` : ''}`,
          )
          onAssigned?.()
          onClose()
        },
      },
    )
  }

  const shiftLabel = shift ? shiftOption(shift).label : null

  return (
    <Modal
      isOpen
      onClose={assign.isPending ? undefined : onClose}
      title="Assign shift"
      description={shiftLabel ?? undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={assign.isPending}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirm} disabled={!canConfirm} isLoading={assign.isPending}>
            {willChange > 0 ? `Assign to ${people(willChange)}` : 'Assign'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {!shift && (
          <FormField label="Shift" required>
            <Select
              options={shiftOptions}
              isLoading={shiftsLoading}
              placeholder="Select a shift…"
              value={shiftOptions.find((o) => o.value === shiftId) ?? null}
              onChange={(opt) => {
                setShiftId(opt?.value ?? null)
                setMode(null)
              }}
            />
          </FormField>
        )}

        {!fromList && (
          <ChoiceGroup label="Assign to" name="assign-target" options={TARGETS} value={type} onChange={changeType} />
        )}

        {type === 'employees' && (
          <FormField label="Employees" required>
            <EmployeeSearchSelect
              isMulti
              value={employees}
              onChange={(opts) => {
                setEmployees(opts ?? [])
                setMode(null)
              }}
              placeholder="Search for employees…"
            />
          </FormField>
        )}
        {type === 'department' && (
          <FormField label="Department" required>
            <Select
              options={departmentOptions}
              placeholder="Select a department…"
              value={departmentOptions.find((o) => o.value === departmentId) ?? null}
              onChange={(opt) => {
                setDepartmentId(opt?.value ?? null)
                setMode(null)
              }}
            />
          </FormField>
        )}
        {type === 'manager' && (
          <FormField label="Manager" required hint="Their direct reports get the shift.">
            <EmployeeSearchSelect
              value={manager}
              onChange={(opt) => {
                setManager(opt ?? null)
                setMode(null)
              }}
              placeholder="Search for a manager…"
            />
          </FormField>
        )}

        {shiftId && target && (
          isError ? (
            <p className="text-sm text-danger">Couldn&rsquo;t count the people in this selection.</p>
          ) : (
            <PreviewCounts preview={preview} isLoading={isFetching} />
          )
        )}

        {current && current.total > 0 && willChange === 0 && !needsMode && (
          <p className="text-sm text-fg-muted">Everyone here is already on this shift.</p>
        )}

        {needsMode && (
          <ChoiceGroup
            label={`${people(current.onOtherShift)} ${current.onOtherShift === 1 ? 'is' : 'are'} on another shift`}
            name="assign-mode"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
        )}
      </div>
    </Modal>
  )
}
