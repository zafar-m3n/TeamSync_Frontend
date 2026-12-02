import { displayDate } from '@/lib/display'

export function fmtDate(value) {
  return displayDate(value)
}

export function fmtTime(value) {
  return displayDate(value, 'p')
}
