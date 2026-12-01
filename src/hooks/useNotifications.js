import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteNotification,
  deleteNotifications,
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notificationService'
import { onSocketEvent } from '@/lib/socket'
import { toast } from '@/hooks/useToast'

export const notificationKeys = {
  all: ['notifications'],
  count: ['notifications', 'unread-count'],
  lists: ['notifications', 'list'],
  list: (params) => ['notifications', 'list', params],
}

export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.count,
    queryFn: getUnreadCount,
    select: (res) => res.data?.count ?? 0,
  })
}

// params: { status?: 'unread' | 'read', page?, limit? }
export function useNotifications(params) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => getNotifications(params),
    select: (res) => ({ rows: res.data ?? [], meta: res.meta ?? null }),
    placeholderData: (previous) => previous,
  })
}

// Cached list pages hold the raw API body: { success, data: rows, meta }.
function forEachList(qc, fn) {
  for (const [key, body] of qc.getQueriesData({ queryKey: notificationKeys.lists })) {
    if (body) fn(key, key[2] ?? {}, body)
  }
}

// A pushed notification (new, or a grouped one whose count went up) moves to the top
// of each first page it belongs on; later pages are refetched since everything shifts.
function applyPushed(qc, row, isNew) {
  forEachList(qc, (key, params, body) => {
    if ((params.page ?? 1) !== 1) {
      qc.invalidateQueries({ queryKey: key, exact: true })
      return
    }
    if (params.status === 'read') return
    const rest = body.data.filter((n) => n.id !== row.id)
    const limit = params.limit ?? body.meta?.limit ?? rest.length + 1
    const total = (body.meta?.total ?? rest.length) + (isNew ? 1 : 0)
    qc.setQueryData(key, {
      ...body,
      data: [row, ...rest].slice(0, limit),
      meta: body.meta && { ...body.meta, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    })
  })
  if (isNew) {
    qc.setQueryData(notificationKeys.count, (body) => body && { ...body, data: { count: (body.data?.count ?? 0) + 1 } })
  }
}

// Keeps the bell and the page live. Mount once while signed in.
export function useNotificationEvents() {
  const qc = useQueryClient()
  useEffect(() => {
    const offNew = onSocketEvent('notification:new', (row) => applyPushed(qc, row, true))
    const offUpdated = onSocketEvent('notification:updated', (row) => applyPushed(qc, row, false))
    // A grouped item was read or removed server-side (e.g. a chat was read): reload.
    const reload = () => qc.invalidateQueries({ queryKey: notificationKeys.all })
    const offRead = onSocketEvent('notification:read', reload)
    const offRemoved = onSocketEvent('notification:removed', reload)
    // Anything pushed while disconnected was missed: reload on every (re)connect.
    const offConnect = onSocketEvent('connect', () => qc.invalidateQueries({ queryKey: notificationKeys.all }))
    return () => {
      offNew()
      offUpdated()
      offConnect()
      offRead()
      offRemoved()
    }
  }, [qc])
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => markNotificationRead(id),
    onSuccess: (res) => {
      const row = res.data
      forEachList(qc, (key, params, body) => {
        if (!body.data.some((n) => n.id === row.id)) return
        if (params.status) qc.invalidateQueries({ queryKey: key, exact: true })
        else qc.setQueryData(key, { ...body, data: body.data.map((n) => (n.id === row.id ? row : n)) })
      })
      qc.invalidateQueries({ queryKey: notificationKeys.count })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
    onError: (error) => toast.error(error.message),
  })
}

export function useDeleteNotifications() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ids) => (ids.length === 1 ? deleteNotification(ids[0]) : deleteNotifications(ids)),
    onSuccess: (res, ids) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all })
      const count = ids.length === 1 ? 1 : (res.data?.deleted ?? ids.length)
      toast.success(count === 1 ? 'Notification deleted' : `${count} notifications deleted`)
    },
    onError: (error) => toast.error(error.message),
  })
}
