import api from '@/lib/axios'

export const getShifts = () => api.get('/shifts')
export const createShift = (data) => api.post('/shifts', data)
export const updateShift = (id, data) => api.patch(`/shifts/${id}`, data)
export const deleteShift = (id) => api.delete(`/shifts/${id}`)
// target: { employeeIds } | { departmentId } | { managerId }
export const previewShiftAssignment = (id, target) => api.post(`/shifts/${id}/assignments/preview`, target)
export const createShiftAssignment = (id, target, mode) => api.post(`/shifts/${id}/assignments`, { ...target, mode })
