import api from './api';

export const getApplications = (params) => api.get('/applications', { params }).then((r) => r.data.applications);
export const getApplication = (id) => api.get(`/applications/${id}`).then((r) => r.data.application);
export const createApplication = (data) => api.post('/applications', data).then((r) => r.data.application);
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data).then((r) => r.data.application);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);
export const getDashboardStats = () => api.get('/dashboard/stats').then((r) => r.data.stats);
