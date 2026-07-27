import axios from './axios'

export const eventsService = {
  getEvents: (page = 1, limit = 20) =>
    axios.get('/events', { params: { page, limit } }),

  getEventById: (id: string) =>
    axios.get(`/events/${id}`),

  createEvent: (data: any) =>
    axios.post('/events', data),

  updateEvent: (id: string, data: any) =>
    axios.put(`/events/${id}`, data),

  deleteEvent: (id: string) =>
    axios.delete(`/events/${id}`),
}
