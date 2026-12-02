import { format } from 'date-fns'

// What an empty optional value shows as, everywhere.
export const NOT_AVAILABLE = 'N/A'

// null, undefined and blank strings are empty; 0 and false are real values.
export const isEmptyValue = (value) =>
  value === null || value === undefined || (typeof value === 'string' && value.trim() === '')

// The value as text, or 'N/A' when it is empty.
export const displayValue = (value) => (isEmptyValue(value) ? NOT_AVAILABLE : value)

// A date as text (date-fns `pattern`, default 'PP'), or 'N/A' when missing or invalid.
export function displayDate(value, pattern = 'PP') {
  if (isEmptyValue(value)) return NOT_AVAILABLE
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? NOT_AVAILABLE : format(d, pattern)
}
