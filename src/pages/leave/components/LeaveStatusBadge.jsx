import Badge from '@/components/ui/Badge'
import Value from '@/components/ui/Value'

const TONE = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Cancelled: 'neutral',
}

export default function LeaveStatusBadge({ status }) {
  return (
    <Badge dot tone={TONE[status] ?? 'neutral'}>
      <Value value={status} />
    </Badge>
  )
}
