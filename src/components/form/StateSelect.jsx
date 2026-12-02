import { forwardRef } from 'react'
import Select from '@/components/ui/Select'
import Input from '@/components/form/Input'
import { useSubdivisions } from '@/hooks/useSubdivisions'

// Subdivisions of `country`; a text field for countries with no subdivision data.
const StateSelect = forwardRef(function StateSelect({ country, value, onChange, onBlur, ...props }, ref) {
  const { data: options = [], isLoading } = useSubdivisions(country)

  if (country && !isLoading && options.length === 0) {
    return (
      <Input
        ref={ref}
        placeholder="Enter state or province"
        maxLength={100}
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        onBlur={onBlur}
        {...props}
      />
    )
  }

  // A stored name missing from the list (e.g. typed before) still shows as selected.
  const selected = value ? (options.find((o) => o.value === value) ?? { value, label: value }) : null

  return (
    <Select
      isClearable
      isDisabled={!country}
      isLoading={isLoading}
      options={options}
      placeholder={country ? 'Select a state or province…' : 'Select a country first'}
      value={selected}
      onChange={(opt) => onChange?.(opt?.value ?? '')}
      onBlur={onBlur}
      {...props}
    />
  )
})

export default StateSelect
