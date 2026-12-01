import { io } from 'socket.io-client'
import { API_BASE_URL } from '@/lib/config'
import { getToken } from '@/lib/token'

// One Socket.IO connection per tab, to the API's origin (the API base URL minus /api/v1).
// The JWT goes in the handshake auth payload, read fresh on every (re)connect.

const AUTH_ERRORS = new Set(['UNAUTHENTICATED', 'INVALID_TOKEN', 'TOKEN_REVOKED', 'ACCOUNT_INACTIVE'])

// A password change revokes the old token a moment before this tab stores the new one,
// so wait before deciding the session is really gone.
const SESSION_CHECK_DELAY_MS = 1500

let socket = null
let usedToken = null
let checkSession = null
let checkTimer = null
let viewingConversationId = null

// The server dropped us or refused the token. If another tab (or this one) has since
// stored a new token, reconnect with it; otherwise let the app verify the session,
// which signs out on a 401.
function onSessionLost() {
  clearTimeout(checkTimer)
  checkTimer = setTimeout(() => {
    if (!checkSession || !getToken()) return
    if (getToken() !== usedToken) socket.connect()
    else checkSession()
  }, SESSION_CHECK_DELAY_MS)
}

function getSocket() {
  if (!socket) {
    socket = io(new URL(API_BASE_URL).origin, {
      autoConnect: false,
      auth: (cb) => {
        usedToken = getToken()
        cb({ token: usedToken })
      },
    })
    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') onSessionLost()
    })
    // The server forgets per-socket state on reconnect, so tell it again what is open.
    socket.on('connect', () => socket.emit('chat:viewing', { conversationId: viewingConversationId }))
    socket.on('connect_error', (err) => {
      if (AUTH_ERRORS.has(err.data?.code)) onSessionLost()
    })
  }
  return socket
}

// (Re)connects with the current token. `onCheckSession` is called when the server
// drops this socket and no newer token exists.
export function startSocket(onCheckSession) {
  checkSession = onCheckSession
  clearTimeout(checkTimer)
  const s = getSocket()
  if (s.connected || s.active) s.disconnect()
  s.connect()
}

export function stopSocket() {
  checkSession = null
  clearTimeout(checkTimer)
  socket?.disconnect()
}

// The conversation open in a visible thread in this tab (null for none). The server skips
// bell items for it and marks its new messages read.
export function setChatViewing(conversationId) {
  if (viewingConversationId === conversationId) return
  viewingConversationId = conversationId
  const s = getSocket()
  if (s.connected) s.emit('chat:viewing', { conversationId })
}

// Subscriptions live on the single socket, so they survive reconnects.
export function onSocketEvent(event, handler) {
  const s = getSocket()
  s.on(event, handler)
  return () => s.off(event, handler)
}
