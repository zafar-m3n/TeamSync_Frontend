import { forwardRef, useState } from 'react'
import Select from '@/components/ui/Select'
import Input from '@/components/form/Input'
import { FieldContext, useFieldProps } from '@/components/form/fieldContext'
import { DEFAULT_PHONE_COUNTRY, DIAL_CODE_OPTIONS, isCountryCode, splitPhone, toE164 } from '@/lib/location'

const formatDialOption = (option, { context }) => (context === 'value' ? `${option.value} ${option.dial}` : option.label)

// Dial-code picker plus number. `value` / `onChange` carry E.164 ('' when empty).
const PhoneInput = forwardRef(function PhoneInput(
  { value, onChange, onBlur, defaultCountry, disabled, placeholder = 'Phone number', ...props },
  ref,
) {
  const field = useFieldProps(props)
  const fallback = isCountryCode(defaultCountry) ? defaultCountry : DEFAULT_PHONE_COUNTRY
  const [parts, setParts] = useState(() => splitPhone(value, fallback))
  const [seen, setSeen] = useState({ value, fallback })

  // Follow outside changes: a form reset, or the default country while no number is typed.
  if (seen.value !== value || seen.fallback !== fallback) {
    setSeen({ value, fallback })
    if (value !== toE164(parts.country, parts.national)) {
      setParts(splitPhone(value, fallback))
    } else if (!parts.national && seen.fallback !== fallback) {
      setParts({ country: fallback, national: '' })
    }
  }

  const update = (next) => {
    const e164 = toE164(next.country, next.national)
    setParts(next)
    setSeen({ value: e164, fallback })
    onChange?.(e164)
  }

  return (
    <div className="flex gap-2">
      {/* The label belongs to the number field, so the picker opts out of the FormField wiring. */}
      <FieldContext.Provider value={null}>
        <div className="w-32 shrink-0">
          <Select
            aria-label="Dial code"
            options={DIAL_CODE_OPTIONS}
            value={DIAL_CODE_OPTIONS.find((o) => o.value === parts.country) ?? null}
            formatOptionLabel={formatDialOption}
            onChange={(opt) => opt && update({ ...parts, country: opt.value })}
            invalid={field.invalid || undefined}
            isDisabled={disabled}
          />
        </div>
      </FieldContext.Provider>
      <Input
        ref={ref}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={placeholder}
        disabled={disabled}
        value={parts.national}
        onChange={(e) => update({ ...parts, national: e.target.value })}
        onBlur={onBlur}
        className="min-w-0 flex-1"
      />
    </div>
  )
})

export default PhoneInput
