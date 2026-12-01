import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onSocketEvent } from '@/lib/socket'
import { useAuth } from '@/store/useAuth'

const DISMISSED_KEY = 'teamsync.desktopNotifications.dismissed'
const PREVIEW_LENGTH = 100

const supported = () => typeof window !== 'undefined' && 'Notification' in window

const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

// Browser permission for desktop pop-ups. Permission is only ever requested from a click.
export function useBrowserNotificationPermission() {
  const [permission, setPermission] = useState(() => (supported() ? Notification.permission : 'unsupported'))
  const [dismissed, setDismissed] = useState(readDismissed)

  const request = async () => {
    if (!supported()) return
    try {
      setPermission(await Notification.requestPermission())
    } catch {
      setPermission(Notification.permission)
    }
  }

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // ignore
    }
  }

  return { permission, shouldAsk: permission === 'default' && !dismissed, request, dismiss }
}

const previewOf = (body) => (body.length > PREVIEW_LENGTH ? `${body.slice(0, PREVIEW_LENGTH - 1)}…` : body)

// A desktop pop-up for someone else's chat message while this tab isn't focused. Clicking it
// brings the tab forward on that conversation. Without permission nothing happens.
export function useChatDesktopNotifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const myId = user?.id
  useEffect(() => {
    if (!myId) return undefined
    return onSocketEvent('chat:message', ({ conversationId, message, senderName }) => {
      if (!supported() || Notification.permission !== 'granted') return
      if (message.senderId === myId || document.hasFocus()) return
      try {
        const popup = new Notification(senderName || 'New message', {
          body: previewOf(message.body),
          tag: `chat:${conversationId}`,
        })
        popup.onclick = () => {
          window.focus()
          navigate(`/messages?c=${conversationId}`)
          popup.close()
        }
      } catch {
        // Some browsers only allow pop-ups from a service worker; skip quietly.
      }
    })
  }, [myId, navigate])
}
