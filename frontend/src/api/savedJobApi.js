import axios from 'axios';

const API_BASE_URL = '/api/jobs/saved';

const getAuthHeaders = () => {
  const token = localStorage.getItem('talenthive_token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  };
};

export const savedJobApi = {
  // Get all saved jobs for current candidate
  getSavedJobs: async () => {
    const response = await axios.get(API_BASE_URL, getAuthHeaders());
    return response.data;
  },

  // Toggle save or unsave a job (or save with optional note)
  toggleSaveJob: async (jobId, notes = '') => {
    const response = await axios.post(
      `${API_BASE_URL}/${jobId}`,
      { jobId, notes },
      getAuthHeaders()
    );
    return response.data;
  },

  // Remove job from saved list
  removeSavedJob: async (jobId) => {
    const response = await axios.delete(`${API_BASE_URL}/${jobId}`, getAuthHeaders());
    return response.data;
  },

  // Update personal note for saved job
  updateNotes: async (jobId, notes) => {
    const response = await axios.put(
      `${API_BASE_URL}/${jobId}/notes`,
      { jobId, notes },
      getAuthHeaders()
    );
    return response.data;
  },
};

export default savedJobApi;

