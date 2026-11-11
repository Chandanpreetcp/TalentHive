import { apiClient } from './client';

export const candidateProfileApi = {
  // Get current candidate's profile
  getProfile: async () => {
    const response = await apiClient.get('/api/candidate/profile');
    return response.data;
  },

  // Create or update candidate profile
  saveProfile: async (profileData) => {
    const response = await apiClient.post('/api/candidate/profile', profileData);
    return response.data;
  },

  // Update candidate profile
  updateProfile: async (profileData) => {
    const response = await apiClient.put('/api/candidate/profile', profileData);
    return response.data;
  },

  // Get public candidate profile by ID (e.g. for employers)
  getPublicProfile: async (profileId) => {
    const response = await apiClient.get(`/api/candidate/profile/public/${profileId}`);
    return response.data;
  },
};

