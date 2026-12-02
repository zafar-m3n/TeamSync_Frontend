import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import clsx from 'clsx'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import FormField from '@/components/form/FormField'
import Input from '@/components/form/Input'
import { DateField, parseYmd } from '@/components/form/DatePicker'
import { toast } from '@/hooks/useToast'
import { useCreateHoliday, useUpdateHoliday } from '@/hooks/useHolidays'

const MAX_DAYS = 31
const FIELDS = ['name', 'startDate', 'endDate']
const MODES = [
  { value: 'single', label: 'Single day' },
  { value: 'range', label: 'Date range' },
]

const schema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
    mode: z.enum(['single', 'range']),
    startDate: z.string().min(1, 'Pick a date'),
    endDate: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.mode !== 'range' || !v.startDate) return
    const issue = (message) => ctx.addIssue({ code: 'custom', path: ['endDate'], message })
    if (!v.endDate) return issue('Pick an end date')
    if (v.endDate < v.startDate) return issue('End date cannot be before the start date')
    const days = Math.round((parseYmd(v.endDate) - parseYmd(v.startDate)) / 86_400_000) + 1
    if (days > MAX_DAYS) issue(`A holiday can be at most ${MAX_DAYS} days long`)
  })

function ModeToggle({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Holiday length" className="inline-flex w-fit rounded-lg border border-line p-0.5">
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={value === m.value}
          onClick={() => onChange(m.value)}
          className={clsx(
            'rounded-md px-3 py-1 text-sm transition-colors',
            value === m.value ? 'bg-brand-50 font-medium text-brand-700' : 'text-fg-muted hover:text-fg',
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

export default function HolidayFormModal({ holiday, onClose }) {
  const isEdit = Boolean(holiday)
  const createMutation = useCreateHoliday()
  const updateMutation = useUpdateHoliday()
  const mutation = isEdit ? updateMutation : createMutation

  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: holiday?.name ?? '',
      mode: holiday && holiday.startDate !== holiday.endDate ? 'range' : 'single',
      startDate: holiday?.startDate ?? '',
      endDate: holiday?.endDate ?? '',
    },
  })
  const mode = watch('mode')

  // Errors without details were already toasted by the mutation hook.
  const showServerErrors = (error) => {
    if (!error.details?.length) return
    const fieldErrors = (error.details ?? [])
      .map((d) => ({ ...d, field: d.field.replace(/^body\./, '') }))
      .filter((d) => FIELDS.includes(d.field))
    if (fieldErrors.length === 0) {
      toast.error(error.message)
      return
    }
    fieldErrors.forEach((d, i) => setError(d.field, { message: d.message }, { shouldFocus: i === 0 }))
  }

  const onSubmit = ({ name, mode, startDate, endDate }) => {
    const data = { name, startDate, endDate: mode === 'single' ? startDate : endDate }
    const options = { onSuccess: onClose, onError: showServerErrors }
    if (isEdit) {
      updateMutation.mutate({ id: holiday.id, data }, options)
    } else {
      createMutation.mutate(data, options)
    }
  }

  const dateField = (name, placeholder, defaultMonth) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <DateField
          value={field.value}
          onChange={(ymd) => field.onChange(ymd ?? '')}
          placeholder={placeholder}
          defaultMonth={defaultMonth}
          withDropdownNav
        />
      )}
    />
  )

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Edit holiday' : 'New holiday'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="holiday-form" variant="primary" isLoading={mutation.isPending}>
            {isEdit ? 'Save changes' : 'Add holiday'}
          </Button>
        </>
      }
    >
      <form
        id="holiday-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <FormField label="Name" required error={errors.name?.message}>
          <Input autoFocus placeholder="Enter holiday name" {...register('name')} />
        </FormField>
        <Controller
          control={control}
          name="mode"
          render={({ field }) => <ModeToggle value={field.value} onChange={field.onChange} />}
        />
        {mode === 'single' ? (
          <FormField label="Date" required error={errors.startDate?.message}>
            {dateField('startDate', 'Select a date')}
          </FormField>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Start date" required error={errors.startDate?.message}>
              {dateField('startDate', 'Select a start date')}
            </FormField>
            <FormField label="End date" required error={errors.endDate?.message}>
              {dateField('endDate', 'Select an end date', watch('startDate'))}
            </FormField>
          </div>
        )}
      </form>
    </Modal>
  )
}
