import axios from 'axios';

const API_BASE_URL = '/api/admin';

const getAuthHeaders = () => {
  const token = localStorage.getItem('talenthive_token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  };
};

export const adminApi = {
  // Platform Metrics
  getMetrics: async () => {
    const response = await axios.get(`${API_BASE_URL}/metrics`, getAuthHeaders());
    return response.data;
  },

  // Company Verification
  getCompanies: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await axios.get(`${API_BASE_URL}/companies`, {
      ...getAuthHeaders(),
      params,
    });
    return response.data;
  },

  updateCompanyVerification: async (id, payload) => {
    const response = await axios.put(`${API_BASE_URL}/companies/${id}/verification`, payload, getAuthHeaders());
    return response.data;
  },

  // Job Moderation
  getJobs: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await axios.get(`${API_BASE_URL}/jobs`, {
      ...getAuthHeaders(),
      params,
    });
    return response.data;
  },

  moderateJob: async (id, payload) => {
    const response = await axios.put(`${API_BASE_URL}/jobs/${id}/moderation`, payload, getAuthHeaders());
    return response.data;
  },

  createTalentHiveRequirement: async (id) => {
    const response = await axios.post(`${API_BASE_URL}/jobs/${id}/create-talenthive-requirement`, {}, getAuthHeaders());
    return response.data;
  },

  // User Management
  getUsers: async ({ role = '', status = '', query = '' } = {}) => {
    const params = {};
    if (role && role !== 'ALL') params.role = role;
    if (status && status !== 'ALL') params.status = status;
    if (query) params.query = query;

    const response = await axios.get(`${API_BASE_URL}/users`, {
      ...getAuthHeaders(),
      params,
    });
    return response.data;
  },

  updateUserStatus: async (id, payload) => {
    const response = await axios.put(`${API_BASE_URL}/users/${id}/status`, payload, getAuthHeaders());
    return response.data;
  },

  // Dispute & Abuse Handling
  getDisputes: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await axios.get(`${API_BASE_URL}/disputes`, {
      ...getAuthHeaders(),
      params,
    });
    return response.data;
  },

  fileDispute: async (payload) => {
    const response = await axios.post(`${API_BASE_URL}/disputes`, payload, getAuthHeaders());
    return response.data;
  },

  resolveDispute: async (id, payload) => {
    const response = await axios.put(`${API_BASE_URL}/disputes/${id}/resolve`, payload, getAuthHeaders());
    return response.data;
  },

  // Audit Logs
  getAuditLogs: async () => {
    const response = await axios.get(`${API_BASE_URL}/audit-logs`, getAuthHeaders());
    return response.data;
  },
};

export default adminApi;

