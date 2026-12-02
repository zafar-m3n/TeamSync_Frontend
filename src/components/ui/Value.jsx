import { NOT_AVAILABLE, isEmptyValue } from '@/lib/display'

// Renders `value`, or a muted "N/A" when it is empty (or already 'N/A' from displayDate).
// `<Value />` with no value is the plain "N/A" placeholder.
export default function Value({ value, children }) {
  const shown = children ?? value
  if (isEmptyValue(shown) || shown === NOT_AVAILABLE) return <span className="text-fg-subtle">{NOT_AVAILABLE}</span>
  return shown
}
