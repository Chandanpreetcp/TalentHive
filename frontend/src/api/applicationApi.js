import { apiClient } from './client';

const API_BASE_URL = '/api/applications';

export const applicationApi = {
  // Candidate: submit application for a job
  applyJob: async (payload) => {
    const response = await apiClient.post(`${API_BASE_URL}/apply`, payload);
    return response.data;
  },

  // Candidate: get all submitted applications
  getMyApplications: async (status = '') => {
    const params = status && status !== 'ALL' ? { status } : {};
    const response = await apiClient.get(`${API_BASE_URL}/my`, { params });
    return response.data;
  },

  // Candidate or Employer: get single application details
  getApplication: async (id) => {
    const response = await apiClient.get(`${API_BASE_URL}/${id}`);
    return response.data;
  },

  // Candidate: withdraw submitted application
  withdrawApplication: async (id) => {
    const response = await apiClient.post(`${API_BASE_URL}/${id}/withdraw`, {});
    return response.data;
  },

  // Candidate: respond to interview request (CONFIRMED, RESCHEDULE_REQUESTED, DECLINED)
  respondInterview: async (id, status, responseNote = '') => {
    const response = await apiClient.post(
      `${API_BASE_URL}/${id}/interview-response`,
      { status, responseNote }
    );
    return response.data;
  },

  // Employer: get all received applications for company's postings
  getEmployerApplications: async (jobId = null, status = '') => {
    const params = {};
    if (jobId) params.jobId = jobId;
    if (status && status !== 'ALL') params.status = status;

    const response = await apiClient.get(`${API_BASE_URL}/employer`, { params });
    return response.data;
  },

  // Employer: update application review status
  updateStatus: async (id, status, employerFeedback = '', internalNotes = '') => {
    const response = await apiClient.put(
      `${API_BASE_URL}/${id}/status`,
      { status, employerFeedback, internalNotes }
    );
    return response.data;
  },

  // Employer: schedule interview request
  scheduleInterview: async (id, interviewData) => {
    const response = await apiClient.post(
      `${API_BASE_URL}/${id}/schedule-interview`,
      interviewData
    );
    return response.data;
  },

  // Employer: extend job offer
  extendOffer: async (id, offerData) => {
    const response = await apiClient.post(
      `${API_BASE_URL}/${id}/offer`,
      offerData
    );
    return response.data;
  },

  // Candidate: accept or decline offer (ACCEPT / DECLINE)
  respondToOffer: async (id, decision, declineReason = '') => {
    const response = await apiClient.post(
      `${API_BASE_URL}/${id}/offer-response`,
      { decision, declineReason }
    );
    return response.data;
  },
};

export default applicationApi;
