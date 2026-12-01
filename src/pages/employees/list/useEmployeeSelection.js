import { useState } from 'react'
import { toEmployeeOption } from '@/components/form/employeeOption'

// Row selection for the Employees list, kept across pages as id -> option.
// `resetKey` (the current filters) changing clears it, so a selection never
// carries people the filtered list no longer shows.
export function useEmployeeSelection(resetKey) {
  const [selected, setSelected] = useState(() => new Map())
  const [key, setKey] = useState(resetKey)
  if (key !== resetKey) {
    setKey(resetKey)
    if (selected.size) setSelected(new Map())
  }

  const update = (fn) =>
    setSelected((prev) => {
      const next = new Map(prev)
      fn(next)
      return next
    })

  const isSelected = (id) => selected.has(id)
  const allSelected = (rows) => rows.length > 0 && rows.every((r) => selected.has(r.id))

  return {
    count: selected.size,
    options: [...selected.values()],
    isSelected,
    allSelected,
    toggle: (emp) => update((m) => (m.has(emp.id) ? m.delete(emp.id) : m.set(emp.id, toEmployeeOption(emp)))),
    togglePage: (rows) => {
      const select = !allSelected(rows)
      update((m) => rows.forEach((r) => (select ? m.set(r.id, toEmployeeOption(r)) : m.delete(r.id))))
    },
    clear: () => setSelected(new Map()),
  }
}
