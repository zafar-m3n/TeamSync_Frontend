import { useState } from 'react'
import Select from '@/components/ui/Select'
import { useEmployees } from '@/hooks/useEmployees'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatEmployeeOption, toEmployeeOption } from '@/components/form/employeeOption'

// Clearable employee picker with server-side search; `value` is a { value, label, role? } option
// (an array of them with `isMulti`). Each option shows the employee's role next to their name.
// `excludeId` hides one employee (e.g. the current user) from the results.
export default function EmployeeSearchSelect({ value, onChange, onBlur, placeholder, excludeId, isMulti = false }) {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query.trim(), 300)
  const { data, isFetching } = useEmployees({
    page: 1,
    limit: 20,
    ...(debouncedQuery ? { search: debouncedQuery } : {}),
  })
  const options = (data?.rows ?? [])
    .filter((e) => excludeId == null || e.id !== excludeId)
    .map(toEmployeeOption)

  return (
    <Select
      isClearable
      isMulti={isMulti}
      options={options}
      isLoading={isFetching}
      filterOption={() => true}
      formatOptionLabel={formatEmployeeOption}
      onInputChange={(v) => setQuery(v)}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
    />
  )
}
