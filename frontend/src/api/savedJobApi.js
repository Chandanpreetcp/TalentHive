import { apiClient } from './client';

const API_BASE_URL = '/api/jobs/saved';

export const savedJobApi = {
  // Get all saved jobs for current candidate
  getSavedJobs: async () => {
    const response = await apiClient.get(API_BASE_URL);
    return response.data;
  },

  // Toggle save or unsave a job (or save with optional note)
  toggleSaveJob: async (jobId, notes = '') => {
    const response = await apiClient.post(
      `${API_BASE_URL}/${jobId}`,
      { jobId, notes }
    );
    return response.data;
  },

  // Remove job from saved list
  removeSavedJob: async (jobId) => {
    const response = await apiClient.delete(`${API_BASE_URL}/${jobId}`);
    return response.data;
  },

  // Update personal note for saved job
  updateNotes: async (jobId, notes) => {
    const response = await apiClient.put(
      `${API_BASE_URL}/${jobId}/notes`,
      { jobId, notes }
    );
    return response.data;
  },
};

export default savedJobApi;
