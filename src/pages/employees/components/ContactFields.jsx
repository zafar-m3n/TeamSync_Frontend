import { Controller, useWatch } from 'react-hook-form'
import Select from '@/components/ui/Select'
import FormField from '@/components/form/FormField'
import Input from '@/components/form/Input'
import PhoneInput from '@/components/form/PhoneInput'
import CountrySelect from '@/components/form/CountrySelect'
import StateSelect from '@/components/form/StateSelect'
import GroupLabel from '@/pages/employees/form/Subheading'

const RELATIONSHIP_OPTIONS = [
  { value: 'Spouse', label: 'Spouse' },
  { value: 'Parent', label: 'Parent' },
  { value: 'Sibling', label: 'Sibling' },
  { value: 'Other', label: 'Other' },
]


// All contact fields are optional on the backend — no `required` flags here.
// Text fields use register(); selects and the phone field use Controller.
export default function ContactFields({ register, control, setValue, errors }) {
  const country = useWatch({ control, name: 'contact.country' })
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <GroupLabel>Address</GroupLabel>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Address Line 1">
            <Input placeholder="Enter street address" {...register('contact.addressLine1')} />
          </FormField>
          <FormField label="Address Line 2">
            <Input placeholder="Apartment, suite or floor" {...register('contact.addressLine2')} />
          </FormField>
          <FormField label="Country" error={errors?.contact?.country?.message}>
            <Controller
              control={control}
              name="contact.country"
              render={({ field }) => (
                <CountrySelect
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={(code) => {
                    if (code === field.value) return
                    field.onChange(code)
                    setValue('contact.state', '', { shouldDirty: true })
                  }}
                />
              )}
            />
          </FormField>
          <FormField label="State / Province" error={errors?.contact?.state?.message}>
            <Controller
              control={control}
              name="contact.state"
              render={({ field }) => <StateSelect {...field} country={country} />}
            />
          </FormField>
          <FormField label="Postal Code">
            <Input placeholder="Enter postal code" {...register('contact.postalCode')} />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <GroupLabel>Emergency contact</GroupLabel>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Emergency Contact Name">
            <Input placeholder="Enter contact's full name" {...register('contact.emergencyContactName')} />
          </FormField>
          <FormField label="Emergency Contact Relationship">
            <Controller
              control={control}
              name="contact.emergencyContactRelationship"
              render={({ field }) => (
                <Select
                  isClearable
                  options={RELATIONSHIP_OPTIONS}
                  placeholder="Select a relationship…"
                  value={
                    RELATIONSHIP_OPTIONS.find((o) => o.value === field.value) ?? null
                  }
                  onChange={(opt) => field.onChange(opt?.value ?? '')}
                  onBlur={field.onBlur}
                />
              )}
            />
          </FormField>
          <FormField label="Emergency Contact Phone" error={errors?.contact?.emergencyContactPhone?.message}>
            <Controller
              control={control}
              name="contact.emergencyContactPhone"
              render={({ field }) => <PhoneInput {...field} defaultCountry={country} />}
            />
          </FormField>
        </div>
      </div>
    </div>
  )
}
