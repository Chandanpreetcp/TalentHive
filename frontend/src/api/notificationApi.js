import { apiClient } from './client';

const API_BASE_URL = '/api/notifications';

export const notificationApi = {
  // Get all notifications for authenticated user
  getNotifications: async () => {
    const response = await apiClient.get(API_BASE_URL);
    return response.data;
  },

  // Get unread notification count
  getUnreadCount: async () => {
    const response = await apiClient.get(`${API_BASE_URL}/unread-count`);
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id) => {
    const response = await apiClient.put(`${API_BASE_URL}/${id}/read`, {});
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await apiClient.put(`${API_BASE_URL}/read-all`, {});
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id) => {
    const response = await apiClient.delete(`${API_BASE_URL}/${id}`);
    return response.data;
  },
};

export default notificationApi;
