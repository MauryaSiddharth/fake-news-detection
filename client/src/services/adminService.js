import api from './api';

export const adminService = {
  // Get dashboard metrics
  async getDashboardStats() {
    const res = await api.get('/admin/dashboard');
    return res.data.data;
  },

  // Users management
  async getUsers() {
    const res = await api.get('/admin/users');
    return res.data.data;
  },

  async updateUserRole(userId, role) {
    const res = await api.patch(`/admin/users/${userId}/role`, { role });
    return res.data.data;
  },

  // Trusted sources CRUD
  async getTrustedSources() {
    const res = await api.get('/admin/sources');
    return res.data.data;
  },

  async addTrustedSource(data) {
    const res = await api.post('/admin/sources', data);
    return res.data.data;
  },

  async updateTrustedSource(id, data) {
    const res = await api.put(`/admin/sources/${id}`, data);
    return res.data.data;
  },

  async deleteTrustedSource(id) {
    const res = await api.delete(`/admin/sources/${id}`);
    return res.data;
  },

  // Python worker status
  async getWorkerStatus() {
    const res = await api.get('/admin/worker/status');
    return res.data.data;
  },

  // Retraining requests
  async getRetrainingRequests() {
    const res = await api.get('/admin/retraining-requests');
    return res.data.data;
  },

  async updateRetrainingStatus(id, status, adminFeedback = '') {
    const res = await api.patch(`/admin/retraining-requests/${id}`, {
      status,
      adminFeedback,
    });
    return res.data.data;
  },
};
