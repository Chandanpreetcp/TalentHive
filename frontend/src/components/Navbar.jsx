import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api/notificationApi';
import {
  LogOut, Plus, Bell, CheckCheck, Calendar, FileText, Eye,
  Briefcase, CheckCircle2, Trash2, ExternalLink
} from 'lucide-react';

export const Navbar = ({ currentView = 'dashboard', onNavigate, onNavigateHome }) => {
  const { user, logout } = useAuth();

  const isEmployerOrAdmin = user && (user.role === 'EMPLOYER' || user.role === 'ADMIN');
  const isCandidate = user && user.role === 'CANDIDATE';

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const notifDropdownRef = useRef(null);

  // Load notifications
  useEffect(() => {
    if (!user) return;

    fetchNotifications();
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  // Handle outside click to dismiss dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
    };
    if (showNotifDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifDropdown]);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifs(true);
      const res = await notificationApi.getNotifications();
      if (res && res.data) {
        setNotifications(res.data);
        const unread = res.data.filter((n) => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.warn('Could not load notifications:', err);
    } finally {
      setLoadingNotifs(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationApi.getUnreadCount();
      if (res && res.data && typeof res.data.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      // quiet fail on background poll
    }
  };

  const handleToggleNotifications = () => {
    if (!showNotifDropdown) {
      fetchNotifications();
    }
    setShowNotifDropdown((prev) => !prev);
  };

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.warn('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.warn('Failed to mark all as read:', err);
    }
  };

  const handleDeleteNotification = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => {
        const item = prev.find((n) => n.id === id);
        if (item && !item.read) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
        return prev.filter((n) => n.id !== id);
      });
    } catch (err) {
      console.warn('Failed to delete notification:', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await handleMarkAsRead(notif.id);
    }
    setShowNotifDropdown(false);

    if (notif.referenceType === 'APPLICATION' && onNavigate) {
      onNavigate('applications');
    } else if (notif.referenceType === 'JOB' && onNavigate) {
      onNavigate('job-feed');
    } else if (notif.referenceType === 'PROFILE' && onNavigate) {
      onNavigate(isCandidate ? 'candidate-profile' : 'dashboard');
    }
  };

  const renderNotifIcon = (type) => {
    switch (type) {
      case 'INTERVIEW_REQUEST':
        return <Calendar size={16} color="#2563eb" />;
      case 'APPLICATION_STATUS':
        return <CheckCircle2 size={16} color="#16a34a" />;
      case 'PROFILE_VIEW':
        return <Eye size={16} color="#7c3aed" />;
      case 'APPLICATION_RECEIVED':
        return <Briefcase size={16} color="#0c0d11" />;
      default:
        return <FileText size={16} color="#0c0d11" />;
    }
  };

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      background: 'rgba(255, 255, 255, 0.96)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-light)',
      padding: '12px 32px',
      transition: 'var(--transition)',
      width: '100%',
    }}>
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
      }}>
        {/* Left: Brand with Logo */}
        <div
          onClick={onNavigateHome}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: onNavigateHome ? 'pointer' : 'default',
          }}
          title="TalentHive Dashboard"
        >
          <img
            src="/logo.png"
            alt="TalentHive Logo"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              objectFit: 'cover',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border-light)',
            }}
          />

          <div style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: 'var(--primary-black)',
          }}>
            TalentHive
          </div>

          {user?.role && (
            <span
              className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : user.role === 'EMPLOYER' ? 'badge-employer' : 'badge-candidate'}`}
              style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: '4px' }}
            >
              {user.role}
            </span>
          )}
        </div>

        {/* Center: Candidate Navigation Links */}
        {isCandidate && onNavigate && (
          <nav style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--bg-canvas)',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-light)',
          }}>
            <button
              onClick={() => onNavigate('job-feed')}
              style={{
                border: 'none',
                background: currentView === 'job-feed' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'job-feed' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Find Jobs
            </button>
            <button
              onClick={() => onNavigate('applications')}
              style={{
                border: 'none',
                background: currentView === 'applications' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'applications' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Applications
            </button>
            <button
              onClick={() => onNavigate('candidate-profile')}
              style={{
                border: 'none',
                background: currentView === 'candidate-profile' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'candidate-profile' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              My Profile & Resumes
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              style={{
                border: 'none',
                background: currentView === 'dashboard' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'dashboard' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Dashboard
            </button>
          </nav>
        )}

        {/* Center: Employer Navigation Links */}
        {isEmployerOrAdmin && onNavigate && (
          <nav style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--bg-canvas)',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-light)',
          }}>
            <button
              onClick={() => onNavigate('dashboard')}
              style={{
                border: 'none',
                background: currentView === 'dashboard' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'dashboard' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Dashboard
            </button>
            <button
              onClick={() => onNavigate('company-profile')}
              style={{
                border: 'none',
                background: currentView === 'company-profile' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'company-profile' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Company Page
            </button>
            <button
              onClick={() => onNavigate('workforce-requirements')}
              style={{
                border: 'none',
                background: currentView === 'workforce-requirements' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'workforce-requirements' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Requirements
            </button>
            <button
              onClick={() => onNavigate('job-feed')}
              style={{
                border: 'none',
                background: currentView === 'job-feed' ? 'var(--primary-black)' : 'transparent',
                color: currentView === 'job-feed' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              Explore Feed
            </button>
            {user?.role === 'ADMIN' && (
              <button
                onClick={() => onNavigate('admin')}
                style={{
                  border: 'none',
                  background: currentView === 'admin' ? 'var(--primary-black)' : 'transparent',
                  color: currentView === 'admin' ? '#ffffff' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>Admin Center</span>
              </button>
            )}
          </nav>
        )}

        {/* Right: Actions, User Info & Sign Out */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Quick Action: Post a Job for Employers */}
            {isEmployerOrAdmin && onNavigate && (
              <button
                onClick={() => onNavigate('workforce-requirements')}
                className="btn btn-primary"
                style={{
                  padding: '7px 16px',
                  fontSize: '0.82rem',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
                title="Post a New Job Requirement"
              >
                <Plus size={14} />
                <span>Post a Job</span>
              </button>
            )}

            {/* Notifications Bell with Popover */}
            <div style={{ position: 'relative' }} ref={notifDropdownRef}>
              <button
                onClick={handleToggleNotifications}
                className="icon-btn"
                title="Notifications"
                aria-label="Notifications"
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: showNotifDropdown ? 'var(--border-light)' : 'var(--bg-canvas)',
                }}
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    minWidth: '18px',
                    height: '18px',
                    borderRadius: '9px',
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                    border: '2px solid #ffffff',
                    lineHeight: 1,
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {showNotifDropdown && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 10px)',
                  width: '360px',
                  maxHeight: '480px',
                  background: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 12px 36px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  zIndex: 100,
                }}>
                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderBottom: '1px solid var(--border-light)',
                    background: '#ffffff',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--bg-canvas)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-light)',
                        }}>
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        style={{
                          border: 'none',
                          background: 'none',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                        title="Mark all as read"
                      >
                        <CheckCheck size={13} />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  {/* Notification List */}
                  <div style={{ flex: 1, overflowY: 'auto', maxHeight: '380px' }}>
                    {loadingNotifs ? (
                      <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div style={{
                        padding: '40px 24px',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <div style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '50%',
                          background: 'var(--bg-canvas)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)',
                        }}>
                          <Bell size={20} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary-black)' }}>
                          All caught up!
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          No recruiter alerts or updates right now.
                        </div>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '12px',
                            padding: '12px 16px',
                            borderBottom: '1px solid var(--border-light)',
                            background: notif.read ? '#ffffff' : '#f8f9fa',
                            cursor: 'pointer',
                            transition: 'background 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            if (notif.read) e.currentTarget.style.background = '#fafafa';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = notif.read ? '#ffffff' : '#f8f9fa';
                          }}
                        >
                          {/* Type Icon */}
                          <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: 'var(--bg-canvas)',
                            border: '1px solid var(--border-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            marginTop: '2px',
                          }}>
                            {renderNotifIcon(notif.type)}
                          </div>

                          {/* Content */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '6px',
                              marginBottom: '2px',
                            }}>
                              <span style={{
                                fontWeight: notif.read ? 600 : 800,
                                fontSize: '0.82rem',
                                color: 'var(--primary-black)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}>
                                {notif.title}
                              </span>
                              {!notif.read && (
                                <span style={{
                                  width: '7px',
                                  height: '7px',
                                  borderRadius: '50%',
                                  background: 'var(--primary)',
                                  flexShrink: 0,
                                }} />
                              )}
                            </div>
                            <p style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-secondary)',
                              lineHeight: 1.4,
                              margin: '0 0 4px 0',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}>
                              {notif.message}
                            </p>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '0.72rem',
                              color: 'var(--text-muted)',
                            }}>
                              <span>{formatTimeAgo(notif.createdAt)}</span>
                              <button
                                onClick={(e) => handleDeleteNotification(notif.id, e)}
                                title="Dismiss notification"
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--text-muted)',
                                  cursor: 'pointer',
                                  padding: '2px 4px',
                                }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 14px 4px 5px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-light)',
            }}>
              {/* Avatar Initial */}
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--primary-black)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.82rem',
                fontFamily: 'var(--font-display)',
              }}>
                {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
              </div>

              {/* Name Only */}
              <span style={{
                fontSize: '0.88rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                letterSpacing: '-0.01em',
              }}>
                {user.firstName} {user.lastName}
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="icon-btn"
              title="Sign Out"
              aria-label="Sign out"
              style={{ width: '38px', height: '38px', borderRadius: '50%' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Not Signed In
          </div>
        )}
      </div>
    </header>
  );
};
export default Navbar;
