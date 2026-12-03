import Avatar from '@/components/ui/Avatar'
import Value from '@/components/ui/Value'

// Avatar, bold name and the email underneath. No email shows the name only.
export default function PersonCell({ name, email, size }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar name={name} size={size} />
      <span className="min-w-40">
        <span className="block font-semibold text-fg wrap-break-word"><Value value={name} /></span>
        {email && <span className="block text-xs text-fg-muted [overflow-wrap:anywhere]">{email}</span>}
      </span>
    </span>
  )
}
