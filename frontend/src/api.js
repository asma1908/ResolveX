import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8080/api' })

export const getIncidents = (status = '') =>
  api.get('/incidents', { params: status ? { status } : {} }).then(r => r.data)
export const getStats = () => api.get('/incidents/stats').then(r => r.data)
export const createIncident = payload => api.post('/incidents', payload).then(r => r.data)
export const updateIncident = (id, payload) => api.put(`/incidents/${id}`, payload).then(r => r.data)
export const deleteIncident = id => api.delete(`/incidents/${id}`)
export default api
