import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'

// Bulk actions for the selected rows. The selection spans pages and clears when filters change.
export default function SelectionBar({ count, onClear, onAssignShift }) {
  return (
    <div
      role="region"
      aria-label="Selected employees"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5"
    >
      <p className="text-sm font-medium text-brand-700">
        {count} selected
        <span className="ml-2 font-normal text-fg-muted">across pages</span>
      </p>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
        <Button variant="primary" size="sm" onClick={onAssignShift}>
          <Icon icon="lucide:clock" width="14" height="14" aria-hidden />
          Assign shift
        </Button>
      </div>
    </div>
  )
}
