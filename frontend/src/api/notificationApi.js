import axios from 'axios';

const API_BASE_URL = '/api/notifications';

const getAuthHeaders = () => {
  const token = localStorage.getItem('talenthive_token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  };
};

export const notificationApi = {
  // Get all notifications for authenticated user
  getNotifications: async () => {
    const response = await axios.get(API_BASE_URL, getAuthHeaders());
    return response.data;
  },

  // Get unread notification count
  getUnreadCount: async () => {
    const response = await axios.get(`${API_BASE_URL}/unread-count`, getAuthHeaders());
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id) => {
    const response = await axios.put(`${API_BASE_URL}/${id}/read`, {}, getAuthHeaders());
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await axios.put(`${API_BASE_URL}/read-all`, {}, getAuthHeaders());
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/${id}`, getAuthHeaders());
    return response.data;
  },
};

export default notificationApi;

