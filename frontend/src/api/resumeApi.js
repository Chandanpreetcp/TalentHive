import axios from 'axios';

const API_BASE_URL = '/api/candidate/resumes';

const getAuthHeaders = () => {
  const token = localStorage.getItem('talenthive_token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  };
};

export const resumeApi = {
  // Get all resumes for candidate
  getMyResumes: async () => {
    const response = await axios.get(API_BASE_URL, getAuthHeaders());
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

    const token = localStorage.getItem('talenthive_token');
    const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Add new resume metadata
  addResume: async (payload) => {
    const response = await axios.post(API_BASE_URL, payload, getAuthHeaders());
    return response.data;
  },

  // Update resume details (e.g. title)
  updateResume: async (id, payload) => {
    const response = await axios.put(`${API_BASE_URL}/${id}`, payload, getAuthHeaders());
    return response.data;
  },

  // Set default resume
  setDefaultResume: async (id) => {
    const response = await axios.put(`${API_BASE_URL}/${id}/default`, {}, getAuthHeaders());
    return response.data;
  },

  // Delete resume
  deleteResume: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/${id}`, getAuthHeaders());
    return response.data;
  },

  // Helper for download URL with auth token query param for iframes / new tabs
  getDownloadUrl: (id) => {
    const token = localStorage.getItem('talenthive_token');
    return token ? `${API_BASE_URL}/download/${id}?token=${encodeURIComponent(token)}` : `${API_BASE_URL}/download/${id}`;
  },
};

export default resumeApi;
