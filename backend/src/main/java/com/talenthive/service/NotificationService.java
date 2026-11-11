package com.talenthive.service;

import com.talenthive.dto.response.NotificationResponse;
import com.talenthive.model.User;

import java.util.List;

public interface NotificationService {

    List<NotificationResponse> getUserNotifications(String userEmail);

    long getUnreadCount(String userEmail);

    NotificationResponse markAsRead(Long notificationId, String userEmail);

    void markAllAsRead(String userEmail);

    void deleteNotification(Long notificationId, String userEmail);

    NotificationResponse createNotification(User recipient, String title, String message, String type, Long referenceId, String referenceType);
}

