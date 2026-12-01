import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMarkNotificationRead } from '@/hooks/useNotifications'

// Clicking a notification marks it read (if unread) and follows its link.
export function useOpenNotification(onOpened) {
  const navigate = useNavigate()
  const { mutate: markRead } = useMarkNotificationRead()
  return useCallback(
    (n) => {
      if (!n.readAt) markRead(n.id)
      onOpened?.()
      if (n.link) navigate(n.link)
    },
    [markRead, navigate, onOpened],
  )
}
