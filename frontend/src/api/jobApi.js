import { apiClient } from './client';

export const jobApi = {
  // Fetch active job postings with optional search query & location
  getJobs: async (query = '', location = '') => {
    const params = new URLSearchParams();
    if (query && query.trim()) params.append('q', query.trim());
    if (location && location.trim()) params.append('location', location.trim());

    const url = `/api/jobs${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  },

  // Fetch single job posting details
  getJobById: async (id) => {
    const response = await apiClient.get(`/api/jobs/${id}`);
    return response.data;
  },
};

