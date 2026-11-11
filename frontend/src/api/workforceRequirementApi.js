import { apiClient } from './client';

export const workforceRequirementApi = {
  getRequirements: async () => {
    const response = await apiClient.get('/api/employer/requirements');
    return response.data;
  },

  getTrashRequirements: async () => {
    const response = await apiClient.get('/api/employer/requirements/trash');
    return response.data;
  },

  getRequirementById: async (id) => {
    const response = await apiClient.get(`/api/employer/requirements/${id}`);
    return response.data;
  },

  createRequirement: async (data) => {
    const response = await apiClient.post('/api/employer/requirements', data);
    return response.data;
  },

  updateRequirement: async (id, data) => {
    const response = await apiClient.put(`/api/employer/requirements/${id}`, data);
    return response.data;
  },

  postRequirement: async (id) => {
    const response = await apiClient.post(`/api/employer/requirements/${id}/post`);
    return response.data;
  },

  deleteRequirement: async (id) => {
    const response = await apiClient.delete(`/api/employer/requirements/${id}`);
    return response.data;
  },

  restoreRequirement: async (id) => {
    const response = await apiClient.post(`/api/employer/requirements/${id}/restore`);
    return response.data;
  },
};
