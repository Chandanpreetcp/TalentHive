import { apiClient, API_BASE_URL } from './client';

const RESUME_API_PATH = '/api/candidate/resumes';

export const resumeApi = {
  // Get all resumes for candidate
  getMyResumes: async () => {
    const response = await apiClient.get(RESUME_API_PATH);
    return response.data;
  },

  // Upload local resume file from candidate's machine (PDF, DOCX)
  uploadResume: async (file, title = '', isDefault = false) => {
    const formData = new FormData();
    formData.append('file', file);
    if (title && title.trim()) {
      formData.append('title', title.trim());
    }
    formData.append('isDefault', isDefault);

    const response = await apiClient.post(`${RESUME_API_PATH}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Add new resume metadata
  addResume: async (payload) => {
    const response = await apiClient.post(RESUME_API_PATH, payload);
    return response.data;
  },

  // Update resume details (e.g. title)
  updateResume: async (id, payload) => {
    const response = await apiClient.put(`${RESUME_API_PATH}/${id}`, payload);
    return response.data;
  },

  // Set default resume
  setDefaultResume: async (id) => {
    const response = await apiClient.put(`${RESUME_API_PATH}/${id}/default`, {});
    return response.data;
  },

  // Delete resume
  deleteResume: async (id) => {
    const response = await apiClient.delete(`${RESUME_API_PATH}/${id}`);
    return response.data;
  },

  // Helper for download URL with auth token query param for iframes / new tabs
  getDownloadUrl: (id) => {
    const token = localStorage.getItem('talenthive_token');
    return token
      ? `${API_BASE_URL}${RESUME_API_PATH}/download/${id}?token=${encodeURIComponent(token)}`
      : `${API_BASE_URL}${RESUME_API_PATH}/download/${id}`;
  },
};

export default resumeApi;
