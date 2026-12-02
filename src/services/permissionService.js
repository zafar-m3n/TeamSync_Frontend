import api from '@/lib/axios'

export const getPermissions = () => api.get('/permissions')
