import api from "@/lib/axios";

export const getMyProfile = () => api.get("/employees/me");
export const getEmployees = (params) => api.get("/employees", { params });
export const getNextEmployeeCode = () => api.get("/employees/next-code");
export const getMyTeam = () => api.get("/employees/team");
export const getEmployee = (id) => api.get(`/employees/${id}`);
export const createEmployee = (data) => api.post("/employees", data);
export const updateEmployee = (id, data) => api.patch(`/employees/${id}`, data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
export const assignShift = (id, shiftId) => api.patch(`/employees/${id}/shift`, { shiftId });
export const uploadDocument = (id, formData) => api.post(`/employees/${id}/documents`, formData);
export const deleteDocument = (id, documentId) => api.delete(`/employees/${id}/documents/${documentId}`);
export const documentDownloadUrl = (id, documentId) => `/employees/${id}/documents/${documentId}/download`;
