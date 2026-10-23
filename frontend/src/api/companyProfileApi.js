import { apiClient } from './client';

export const companyProfileApi = {
  getProfile: async () => {
    try {
      const response = await apiClient.get('/api/employer/company-profile');
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return { success: true, data: null };
      }
      throw error;
    }
  },

  createProfile: async (data) => {
    const response = await apiClient.post('/api/employer/company-profile', data);
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await apiClient.put('/api/employer/company-profile', data);
    return response.data;
  },
};
