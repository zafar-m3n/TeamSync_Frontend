import { Controller, useForm } from 'react-hook-form'
import { Icon } from '@iconify/react'
import MultiSelect from '@/components/ui/MultiSelect'
import Modal from '@/components/ui/Modal'
import FormField from '@/components/form/FormField'
import Button from '@/components/ui/Button'
import { useAssignTargets } from '@/hooks/useAssignTargets'
import { useBulkAssign } from '@/hooks/useTrainingMutations'

const toOptions = (rows, label) => rows.map((r) => ({ value: r.id, label: label(r) }))

function TargetSelect({ control, name, options, placeholder, isLoading }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <MultiSelect
          options={options}
          isLoading={isLoading}
          placeholder={placeholder}
          value={options.filter((o) => field.value.includes(o.value))}
          onChange={(selected) => field.onChange(selected.map((o) => o.value))}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

function EmptyNote({ children }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-line bg-surface-subtle px-3 py-2 text-sm text-fg-subtle">
      <Icon icon="lucide:info" width="14" height="14" aria-hidden />
      {children}
    </div>
  )
}

export default function AssignDocumentModal({ document: doc, onClose }) {
  const { data: targets, isLoading } = useAssignTargets()
  const mutation = useBulkAssign()

  const employeeOptions = toOptions(targets?.employees ?? [], (e) => e.fullName)
  const departmentOptions = toOptions(targets?.departments ?? [], (d) => d.name)

  const { control, handleSubmit, watch } = useForm({
    defaultValues: { employeeIds: [], departmentIds: [] },
  })
  const hasTarget = watch('employeeIds').length + watch('departmentIds').length > 0

  const onSubmit = (values) => {
    mutation.mutate({ documentId: doc.id, ...values }, { onSuccess: onClose })
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Assign "${doc.title}"`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="assign-document-form"
            variant="primary"
            isLoading={mutation.isPending}
            disabled={!hasTarget}
          >
            Assign
          </Button>
        </>
      }
    >
      <form
        id="assign-document-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <p className="text-sm text-fg-muted">
          Pick employees, departments, or both. People who join a department later get it too.
        </p>

        <FormField label="Employees">
          {!isLoading && employeeOptions.length === 0 ? (
            <EmptyNote>No employees you can assign to</EmptyNote>
          ) : (
            <TargetSelect
              control={control}
              name="employeeIds"
              options={employeeOptions}
              isLoading={isLoading}
              placeholder="Select employees…"
            />
          )}
        </FormField>

        <FormField label="Departments">
          {!isLoading && departmentOptions.length === 0 ? (
            <EmptyNote>You aren&rsquo;t the head of any department</EmptyNote>
          ) : (
            <TargetSelect
              control={control}
              name="departmentIds"
              options={departmentOptions}
              isLoading={isLoading}
              placeholder="Select departments…"
            />
          )}
        </FormField>
      </form>
    </Modal>
  )
}
