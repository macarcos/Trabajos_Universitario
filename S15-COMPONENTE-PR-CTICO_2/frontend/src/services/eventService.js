import api from './api.js';

// Funciones que consumen los endpoints de eventos
export const eventService = {
  getAll: (search = '') =>
    api.get('/events', { params: search ? { search } : {} }).then((r) => r.data),

  getById: (id) => api.get(`/events/${id}`).then((r) => r.data),

  create: (data) => api.post('/events', data).then((r) => r.data),

  update: (id, data) => api.put(`/events/${id}`, data).then((r) => r.data),

  remove: (id) => api.delete(`/events/${id}`).then((r) => r.data),

  getStats: () => api.get('/events/stats').then((r) => r.data),
};
