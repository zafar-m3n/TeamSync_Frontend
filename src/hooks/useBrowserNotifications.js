import { useEffect, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { onSocketEvent } from '@/lib/socket'
import { useAuth } from '@/store/useAuth'

// Per browser: whether pop-ups are on (default on), and "Not now" on the prompt, which lasts
// until the next login. The browser's own permission can't be revoked by a website, so "off"
// is our setting alone.
const ENABLED_KEY = 'teamsync.desktopNotifications.enabled'
const SNOOZED_KEY = 'teamsync.desktopNotifications.snoozed'
const LEGACY_DISMISSED_KEY = 'teamsync.desktopNotifications.dismissed' // the old "never ask again"
const PREVIEW_LENGTH = 100

const supported = () => typeof window !== 'undefined' && 'Notification' in window

// Storage can be unavailable (private mode, blocked); every access is guarded.
const read = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // ignore
  }
}
write(LEGACY_DISMISSED_KEY, null)

// One shared state for the prompt, the bell switch and the pop-ups.
const compute = () => ({
  permission: supported() ? Notification.permission : 'unsupported',
  enabled: read(ENABLED_KEY) !== '0',
  snoozed: read(SNOOZED_KEY) === '1',
})
let state = compute()
const listeners = new Set()
const refresh = () => {
  const next = compute()
  if (next.permission === state.permission && next.enabled === state.enabled && next.snoozed === state.snoozed) return
  state = next
  listeners.forEach((listener) => listener())
}

let stopWatching = null
// Follow other tabs (storage) and permission changes made in the browser's settings.
function watch() {
  const onStorage = (e) => {
    if (e.key === null || e.key?.startsWith('teamsync.desktopNotifications.')) refresh()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('focus', refresh)
  let status = null
  navigator.permissions
    ?.query({ name: 'notifications' })
    .then((s) => {
      status = s
      s.addEventListener('change', refresh)
    })
    .catch(() => {})
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('focus', refresh)
    status?.removeEventListener('change', refresh)
  }
}
const subscribe = (listener) => {
  listeners.add(listener)
  if (listeners.size === 1) stopWatching = watch()
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) stopWatching?.()
  }
}
const getSnapshot = () => state

// Called on login, so "Not now" hides the prompt only until the next login.
export function clearDesktopNotificationSnooze() {
  write(SNOOZED_KEY, null)
  refresh()
}

// Asking is only ever done from a click (browsers require it). A granted request turns pop-ups on.
async function requestPermission() {
  if (!supported()) return
  try {
    const result = await Notification.requestPermission()
    if (result === 'granted') write(ENABLED_KEY, '1')
  } catch {
    // ignore; the current permission is re-read below
  }
  refresh()
}

/**
 * permission: 'default' | 'granted' | 'denied' | 'unsupported'.
 * enabled: our on/off switch (only meaningful once granted). shouldAsk: show the in-app prompt.
 */
export function useDesktopNotifications() {
  const { permission, enabled, snoozed } = useSyncExternalStore(subscribe, getSnapshot)
  return {
    permission,
    enabled,
    shouldAsk: permission === 'default' && !snoozed,
    request: requestPermission,
    snooze: () => {
      write(SNOOZED_KEY, '1')
      refresh()
    },
    setEnabled: (on) => {
      write(ENABLED_KEY, on ? '1' : '0')
      refresh()
    },
  }
}

const canPopUp = () => supported() && Notification.permission === 'granted' && read(ENABLED_KEY) !== '0'

const previewOf = (body) => (body.length > PREVIEW_LENGTH ? `${body.slice(0, PREVIEW_LENGTH - 1)}…` : body)

// A desktop pop-up for someone else's chat message while this tab isn't focused. Clicking it
// brings the tab forward on that conversation. Nothing happens without permission or when the
// bell's switch is off.
export function useChatDesktopNotifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const myId = user?.id
  useEffect(() => {
    if (!myId) return undefined
    return onSocketEvent('chat:message', ({ conversationId, message, senderName }) => {
      if (!canPopUp()) return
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
