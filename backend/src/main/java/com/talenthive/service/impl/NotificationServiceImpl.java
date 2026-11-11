package com.talenthive.service.impl;

import com.talenthive.dto.response.NotificationResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.Notification;
import com.talenthive.model.User;
import com.talenthive.repository.NotificationRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceImpl.class);

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user)
                .stream()
                .map(NotificationResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        return notificationRepository.countByRecipientAndIsReadFalse(user);
    }

    @Override
    public NotificationResponse markAsRead(Long notificationId, String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Notification notif = notificationRepository.findByIdAndRecipient(notificationId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + notificationId));

        notif.setRead(true);
        Notification saved = notificationRepository.save(notif);
        return NotificationResponse.fromEntity(saved);
    }

    @Override
    public void markAllAsRead(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        notificationRepository.markAllAsRead(user);
        log.info("Marked all notifications as read for user: {}", userEmail);
    }

    @Override
    public void deleteNotification(Long notificationId, String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Notification notif = notificationRepository.findByIdAndRecipient(notificationId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + notificationId));

        notificationRepository.delete(notif);
        log.info("Deleted notification #{} for user: {}", notificationId, userEmail);
    }

    @Override
    public NotificationResponse createNotification(User recipient, String title, String message, String type, Long referenceId, String referenceType) {
        Notification notif = new Notification(recipient, title, message, type, referenceId, referenceType);
        Notification saved = notificationRepository.save(notif);
        log.info("Notification #{} created for user: {} [{}]", saved.getId(), recipient.getEmail(), title);
        return NotificationResponse.fromEntity(saved);
    }
}

