import { format, isSameDay, isToday, isYesterday, isThisYear } from 'date-fns'

export const unreadBadgeText = (count) => (count > 99 ? '99+' : String(count))

// Conversation list: time today, otherwise the date.
export function formatListTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (isToday(date)) return format(date, 'HH:mm')
  if (isYesterday(date)) return 'Yesterday'
  return format(date, isThisYear(date) ? 'd MMM' : 'd MMM yyyy')
}

export const formatMessageTime = (value) => format(new Date(value), 'HH:mm')

export function formatDayLabel(value) {
  const date = new Date(value)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, isThisYear(date) ? 'EEEE, d MMMM' : 'd MMMM yyyy')
}

export const isNewDay = (message, previous) =>
  !previous || !isSameDay(new Date(message.createdAt), new Date(previous.createdAt))
