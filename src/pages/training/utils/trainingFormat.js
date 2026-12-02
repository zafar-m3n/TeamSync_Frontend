import { NOT_AVAILABLE, displayDate } from '@/lib/display'

export function fmtDate(value) {
  return displayDate(value)
}

export function renderTarget(a) {
  const emp = a.employee?.fullName
  const dept = a.department?.name
  if (emp && dept) return `${emp} · ${dept}`
  return emp || dept || NOT_AVAILABLE
}
