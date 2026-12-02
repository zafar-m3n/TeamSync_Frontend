import Select from '@/components/ui/Select'
import { COUNTRY_OPTIONS } from '@/lib/location'

// `value` / `onChange` carry the ISO code ('LK'), or '' when cleared.
export default function CountrySelect({ value, onChange, placeholder = 'Select a country…', ...props }) {
  return (
    <Select
      isClearable
      options={COUNTRY_OPTIONS}
      placeholder={placeholder}
      value={COUNTRY_OPTIONS.find((o) => o.value === value) ?? null}
      onChange={(opt) => onChange?.(opt?.value ?? '')}
      {...props}
    />
  )
}
