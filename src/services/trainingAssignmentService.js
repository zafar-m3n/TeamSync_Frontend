import api from '@/lib/axios'

export const getMyAssignments = (params) =>
  api.get('/training-assignments/mine', { params })
export const getAllTrainingAssignments = (params) =>
  api.get('/training-assignments', { params })
export const getAssignTargets = () => api.get('/training-assignments/targets')
export const bulkAssign = (data) => api.post('/training-assignments/bulk', data)
export const removeAssignment = (id) => api.delete(`/training-assignments/${id}`)
