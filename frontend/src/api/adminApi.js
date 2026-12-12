import { apiClient } from './client';

const API_BASE_URL = '/api/admin';

export const adminApi = {
  // Platform Metrics
  getMetrics: async () => {
    const response = await apiClient.get(`${API_BASE_URL}/metrics`);
    return response.data;
  },

  // Company Verification
  getCompanies: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await apiClient.get(`${API_BASE_URL}/companies`, { params });
    return response.data;
  },

  updateCompanyVerification: async (id, payload) => {
    const response = await apiClient.put(`${API_BASE_URL}/companies/${id}/verification`, payload);
    return response.data;
  },

  // Job Moderation
  getJobs: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await apiClient.get(`${API_BASE_URL}/jobs`, { params });
    return response.data;
  },

  moderateJob: async (id, payload) => {
    const response = await apiClient.put(`${API_BASE_URL}/jobs/${id}/moderation`, payload);
    return response.data;
  },

  createTalentHiveRequirement: async (id) => {
    const response = await apiClient.post(`${API_BASE_URL}/jobs/${id}/create-talenthive-requirement`, {});
    return response.data;
  },

  // User Management
  getUsers: async ({ role = '', status = '', query = '' } = {}) => {
    const params = {};
    if (role && role !== 'ALL') params.role = role;
    if (status && status !== 'ALL') params.status = status;
    if (query) params.query = query;

    const response = await apiClient.get(`${API_BASE_URL}/users`, { params });
    return response.data;
  },

  updateUserStatus: async (id, payload) => {
    const response = await apiClient.put(`${API_BASE_URL}/users/${id}/status`, payload);
    return response.data;
  },

  // Dispute & Abuse Handling
  getDisputes: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await apiClient.get(`${API_BASE_URL}/disputes`, { params });
    return response.data;
  },

  fileDispute: async (payload) => {
    const response = await apiClient.post(`${API_BASE_URL}/disputes`, payload);
    return response.data;
  },

  resolveDispute: async (id, payload) => {
    const response = await apiClient.put(`${API_BASE_URL}/disputes/${id}/resolve`, payload);
    return response.data;
  },

  // Audit Logs
  getAuditLogs: async () => {
    const response = await apiClient.get(`${API_BASE_URL}/audit-logs`);
    return response.data;
  },
};

export default adminApi;
