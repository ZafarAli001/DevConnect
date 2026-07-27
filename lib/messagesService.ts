import axios from './axios'

export const messagesService = {
  getConversations: (page = 1, limit = 20) =>
    axios.get('/messages/conversations', { params: { page, limit } }),

  getConversation: (id: string, page = 1, limit = 50) =>
    axios.get(`/messages/conversations/${id}`, { params: { page, limit } }),

  createConversation: (data: any) =>
    axios.post('/messages/conversations', data),

  sendMessage: (conversationId: string, data: any) =>
    axios.post(`/messages/conversations/${conversationId}/messages`, data),
}
