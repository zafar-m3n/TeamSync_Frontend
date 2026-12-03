import { Controller } from 'react-hook-form'
import FormField from '@/components/form/FormField'
import PhoneInput from '@/components/form/PhoneInput'

// Phone is checked on blur and on save; editing clears the error until the next check.
export default function PhoneField({ form, name, label, error, defaultCountry }) {
  const { control, setValue, clearErrors, trigger } = form
  return (
    <FormField label={label} error={error}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <PhoneInput
            ref={field.ref}
            name={field.name}
            value={field.value}
            disabled={field.disabled}
            defaultCountry={defaultCountry}
            onChange={(value) => {
              setValue(name, value, { shouldDirty: true })
              clearErrors(name)
            }}
            onBlur={() => {
              field.onBlur()
              trigger(name)
            }}
          />
        )}
      />
    </FormField>
  )
}
