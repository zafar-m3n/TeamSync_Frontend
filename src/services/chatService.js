import api from '@/lib/axios'

export const getChatContacts = (search) => api.get('/chat/contacts', { params: search ? { search } : {} })
export const getConversations = () => api.get('/chat/conversations')
export const startConversation = (userId) => api.post('/chat/conversations', { userId })
export const getMessages = (conversationId, params) => api.get(`/chat/conversations/${conversationId}/messages`, { params })
export const sendMessage = (conversationId, body) => api.post(`/chat/conversations/${conversationId}/messages`, { body })
export const deleteMessage = (messageId) => api.delete(`/chat/messages/${messageId}`)
export const markConversationRead = (conversationId, messageId) =>
  api.post(`/chat/conversations/${conversationId}/read`, { messageId })
