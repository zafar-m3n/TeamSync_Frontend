import { useEffect } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteMessage,
  getChatContacts,
  getConversations,
  getMessages,
  markConversationRead,
  sendMessage,
  startConversation,
} from '@/services/chatService'
import { onSocketEvent } from '@/lib/socket'
import { useAuth } from '@/store/useAuth'
import { toast } from '@/hooks/useToast'

export const MAX_MESSAGE_LENGTH = 4000
const PAGE_SIZE = 30

export const chatKeys = {
  all: ['chat'],
  conversations: ['chat', 'conversations'],
  messages: (conversationId) => ['chat', 'messages', Number(conversationId)],
  contacts: (search) => ['chat', 'contacts', search],
}

// ---- Queries ----

export function useConversations() {
  return useQuery({
    queryKey: chatKeys.conversations,
    queryFn: getConversations,
    select: (res) => res.data ?? [],
  })
}

export function useChatUnreadTotal() {
  const { data } = useQuery({
    queryKey: chatKeys.conversations,
    queryFn: getConversations,
    select: (res) => (res.data ?? []).reduce((sum, c) => sum + c.unreadCount, 0),
  })
  return data ?? 0
}

export function useConversation(conversationId) {
  const { data, ...rest } = useConversations()
  return { ...rest, data: data?.find((c) => c.id === Number(conversationId)) ?? null }
}

export function useChatContacts(search, enabled = true) {
  return useQuery({
    queryKey: chatKeys.contacts(search),
    queryFn: () => getChatContacts(search),
    select: (res) => res.data ?? [],
    enabled,
    placeholderData: (previous) => previous,
  })
}

// Pages come newest first from the API; `messages` is the whole loaded history, oldest first.
export function useMessages(conversationId) {
  const query = useInfiniteQuery({
    queryKey: chatKeys.messages(conversationId),
    queryFn: ({ pageParam }) => getMessages(conversationId, { limit: PAGE_SIZE, ...(pageParam ? { before: pageParam } : {}) }),
    initialPageParam: null,
    getNextPageParam: (last) => (last.meta?.hasMore ? last.meta.nextBefore : undefined),
    enabled: Boolean(conversationId),
  })
  const messages = query.data ? [...query.data.pages].reverse().flatMap((page) => page.data) : []
  return { ...query, messages }
}

// ---- Cache helpers ----

// Cached conversation list holds the raw body: { success, data: conversations }.
function updateConversations(qc, fn) {
  qc.setQueryData(chatKeys.conversations, (body) => body && { ...body, data: fn(body.data) })
}

const byActivity = (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt) || b.id - a.id

function upsertConversation(qc, view) {
  updateConversations(qc, (list) => [view, ...list.filter((c) => c.id !== view.id)].sort(byActivity))
}

// Appends to the newest loaded page, once (the sender sees both the response and the event).
function appendMessage(qc, message) {
  qc.setQueryData(chatKeys.messages(message.conversationId), (data) => {
    if (!data || data.pages.some((p) => p.data.some((m) => m.id === message.id))) return data
    const [newest, ...older] = data.pages
    return { ...data, pages: [{ ...newest, data: [...newest.data, message] }, ...older] }
  })
}

function removeMessage(qc, conversationId, messageId) {
  qc.setQueryData(chatKeys.messages(conversationId), (data) =>
    data && { ...data, pages: data.pages.map((p) => ({ ...p, data: p.data.filter((m) => m.id !== messageId) })) },
  )
}

// A new message moves its conversation to the top. Unknown conversations are fetched.
function applyMessage(qc, message, myId) {
  appendMessage(qc, message)
  const list = qc.getQueryData(chatKeys.conversations)?.data
  if (!list) return
  if (!list.some((c) => c.id === message.conversationId)) {
    qc.invalidateQueries({ queryKey: chatKeys.conversations })
    return
  }
  updateConversations(qc, (items) =>
    items
      .map((c) =>
        c.id === message.conversationId && message.id > (c.lastMessage?.id ?? 0)
          ? {
              ...c,
              lastMessage: message,
              lastActivityAt: message.createdAt,
              unreadCount: message.senderId === myId ? 0 : c.unreadCount + 1,
            }
          : c,
      )
      .sort(byActivity),
  )
}

function applyRead(qc, { conversationId, userId, lastReadMessageId }, myId) {
  updateConversations(qc, (items) =>
    items.map((c) => {
      if (c.id !== Number(conversationId)) return c
      if (userId !== myId) {
        return { ...c, otherLastReadMessageId: Math.max(c.otherLastReadMessageId ?? 0, lastReadMessageId) }
      }
      return lastReadMessageId >= (c.lastMessage?.id ?? 0) ? { ...c, unreadCount: 0 } : c
    }),
  )
  if (userId === myId) qc.invalidateQueries({ queryKey: chatKeys.conversations })
}

// Keeps chat caches live from socket events. Mount once while signed in.
export function useChatEvents() {
  const qc = useQueryClient()
  const { user } = useAuth()
  const myId = user?.id
  useEffect(() => {
    if (!myId) return undefined
    const offs = [
      onSocketEvent('chat:message', ({ message }) => applyMessage(qc, message, myId)),
      onSocketEvent('chat:message_deleted', ({ conversationId, messageId }) => {
        removeMessage(qc, conversationId, messageId)
        // Preview and unread count are recomputed server-side without the deleted message.
        qc.invalidateQueries({ queryKey: chatKeys.conversations })
      }),
      onSocketEvent('chat:read', (payload) => applyRead(qc, payload, myId)),
      // Anything pushed while disconnected was missed.
      onSocketEvent('connect', () => qc.invalidateQueries({ queryKey: chatKeys.all })),
    ]
    return () => offs.forEach((off) => off())
  }, [qc, myId])
}

// ---- Mutations ----

export function useStartConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId) => startConversation(userId),
    onSuccess: (res) => upsertConversation(qc, res.data),
    onError: (error) => toast.error(error.message),
  })
}

export function useSendMessage(conversationId) {
  const qc = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: (body) => sendMessage(conversationId, body),
    onSuccess: (res) => applyMessage(qc, res.data, user.id),
    onError: (error) => {
      toast.error(error.message)
      if (error.status === 403 || error.status === 404) qc.invalidateQueries({ queryKey: chatKeys.conversations })
    },
  })
}

export function useDeleteMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (message) => deleteMessage(message.id),
    onSuccess: (_res, message) => {
      removeMessage(qc, message.conversationId, message.id)
      qc.invalidateQueries({ queryKey: chatKeys.conversations })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useMarkConversationRead() {
  const qc = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: ({ conversationId, messageId }) => markConversationRead(conversationId, messageId),
    onSuccess: (res) => applyRead(qc, { ...res.data, userId: user.id }, user.id),
  })
}
