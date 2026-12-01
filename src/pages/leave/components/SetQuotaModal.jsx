import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Input from '@/components/form/Input'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Skeleton, { LoadingRegion } from '@/components/ui/Skeleton'
import { useLeaveBalance, useSetLeaveQuota } from '@/hooks/useLeaveBalance'

// An empty field means "use the default" and is sent as null.
const schema = z.object({
  quotas: z.record(
    z.string(),
    z.union([
      z.literal('').transform(() => null),
      z.coerce.number().min(0, 'Cannot be negative'),
    ]),
  ),
})

// Field keys are prefixed: a bare numeric key would be read as an array index.
const fieldKey = (leaveTypeId) => `t${leaveTypeId}`

// What is saved now: the override, or null when the default applies.
const savedTotal = (b) => (b.isOverride ? b.totalDays : null)

function QuotaForm({ employeeId, year, balances, onClose, mutation }) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      quotas: Object.fromEntries(balances.map((b) => [fieldKey(b.leaveTypeId), savedTotal(b) ?? ''])),
    },
  })

  const onSubmit = ({ quotas }) => {
    const changed = balances
      .map((b) => ({ leaveTypeId: b.leaveTypeId, totalDays: quotas[fieldKey(b.leaveTypeId)] }))
      .filter((q) => q.totalDays !== savedTotal(balances.find((b) => b.leaveTypeId === q.leaveTypeId)))
    if (changed.length === 0) {
      onClose()
      return
    }
    mutation.mutate({ employeeId, year, quotas: changed }, { onSuccess: onClose })
  }

  const values = useWatch({ control, name: 'quotas' })

  return (
    <form id="set-quota-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <table className="w-full text-sm">
        <thead className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-fg-muted">
          <tr>
            <th className="py-2">Leave type</th>
            <th className="py-2 text-right">Used</th>
            <th className="w-44 py-2 pl-4">Total days</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line text-fg">
          {balances.map((b) => {
            const key = fieldKey(b.leaveTypeId)
            const error = errors.quotas?.[key]?.message
            const usesDefault = values?.[key] === '' || values?.[key] == null
            return (
              <tr key={b.leaveTypeId}>
                <td className="py-2.5 font-medium">{b.leaveTypeName}</td>
                <td className="py-2.5 text-right tabular-nums text-fg-muted">{b.usedDays}</td>
                <td className="py-2.5 pl-4">
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder={String(b.defaultDays)}
                    aria-label={`${b.leaveTypeName} total days`}
                    {...register(`quotas.${key}`)}
                  />
                  {error ? (
                    <p className="mt-1 text-xs text-danger">{error}</p>
                  ) : usesDefault ? (
                    <p className="mt-1 text-xs text-fg-muted">Default: {b.defaultDays}</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setValue(`quotas.${key}`, '', { shouldDirty: true })}
                      className="mt-1 rounded text-xs font-medium text-brand-700 hover:text-brand-600 hover:underline focus-visible:focus-ring"
                    >
                      Use default ({b.defaultDays})
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </form>
  )
}

export default function SetQuotaModal({ employeeId, year, onClose }) {
  const { data: balances, isLoading } = useLeaveBalance(employeeId, year)
  const mutation = useSetLeaveQuota()

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Set leave quotas (${year})`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="set-quota-form"
            variant="primary"
            isLoading={mutation.isPending}
            disabled={!balances?.length}
          >
            Save
          </Button>
        </>
      }
    >
      {isLoading ? (
        <LoadingRegion label="Loading quotas" className="space-y-3">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </LoadingRegion>
      ) : !balances?.length ? (
        <EmptyState compact icon="lucide:tags" message="Create a leave type before setting quotas." />
      ) : (
        <QuotaForm
          employeeId={employeeId}
          year={year}
          balances={balances}
          onClose={onClose}
          mutation={mutation}
        />
      )}
    </Modal>
  )
}
