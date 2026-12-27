import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api/notificationApi';
import {
  Bell, CheckCheck, Trash2, Plus, Menu, ChevronDown,
  User as UserIcon, LogOut as LogOutIcon
} from 'lucide-react';

export const TopHeader = ({ currentView, onNavigate, onToggleMobileMenu }) => {
  const { user, logout } = useAuth();
  const isEmployerOrAdmin = user && (user.role === 'EMPLOYER' || user.role === 'ADMIN');

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const notifDropdownRef = useRef(null);

  // Profile dropdown
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifs(true);
      const res = await notificationApi.getNotifications();
      if (res?.data) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n) => !n.read).length);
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
      if (res?.data?.unreadCount !== undefined) {
        setUnreadCount(res.data.unreadCount);
      }
    } catch { /* quiet */ }
  };

  const handleToggleNotifications = () => {
    if (!showNotifDropdown) fetchNotifications();
    setShowNotifDropdown((p) => !p);
    setShowProfileMenu(false);
  };

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch { /* */ }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* */ }
  };

  const handleDeleteNotification = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => {
        const item = prev.find((n) => n.id === id);
        if (item && !item.read) setUnreadCount((c) => Math.max(0, c - 1));
        return prev.filter((n) => n.id !== id);
      });
    } catch { /* */ }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) await handleMarkAsRead(notif.id);
    setShowNotifDropdown(false);
    if (notif.referenceType === 'APPLICATION') onNavigate?.('applications');
    else if (notif.referenceType === 'JOB') onNavigate?.('job-feed');
    else if (notif.referenceType === 'PROFILE') onNavigate?.('candidate-profile');
  };

  const getViewTitle = () => {
    switch (currentView) {
      case 'dashboard': return user?.role === 'ADMIN' ? 'Dashboard' : user?.role === 'EMPLOYER' ? 'Hiring Dashboard' : 'Career Hub';
      case 'admin': return 'Admin Center';
      case 'workforce-requirements': return 'Requisitions';
      case 'company-profile': return user?.role === 'ADMIN' ? 'Organization' : 'Company Page';
      case 'job-feed': return 'Explore Job Feed';
      case 'internships': return 'Internship Opportunities';
      case 'trainings': return 'Training Programs & Cohorts';
      case 'courses': return 'Courses & Certifications';
      case 'candidate-profile': return 'Profile & Resumes';
      case 'applications': return 'Applications';
      default: return 'TalentHive';
    }
  };

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'Recently';
    const diffSec = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user?.email?.split('@')[0] || 'User';

  const initials = user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U';

  return (
    <header className="th-header" style={{
      height: '56px',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      background: 'rgba(255, 255, 255, 0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid #eee',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Left: Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
        {onToggleMobileMenu && (
          <button onClick={onToggleMobileMenu} className="icon-btn th-mobile-menu-btn" style={{ width: '32px', height: '32px', flexShrink: 0 }}>
            <Menu size={16} />
          </button>
        )}
        <span className="th-header-crumb-root" style={{ fontSize: '0.85rem', color: '#aaa', fontWeight: 450 }}>TalentHive</span>
        <span className="th-header-crumb-root" style={{ color: '#ddd', fontSize: '0.85rem' }}>/</span>
        <span className="th-header-title" style={{ fontWeight: 600, fontSize: '0.9rem', color: '#111' }}>{getViewTitle()}</span>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>

        {/* Post a Job */}
        {isEmployerOrAdmin && onNavigate && (
          <button
            onClick={() => onNavigate('workforce-requirements')}
            className="btn btn-primary"
            style={{ padding: '7px 16px', fontSize: '0.85rem', fontWeight: 500 }}
          >
            <Plus size={14} />
            <span>Post a Job</span>
          </button>
        )}

        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifDropdownRef}>
          <button
            onClick={handleToggleNotifications}
            className="icon-btn"
            title="Notifications"
            style={{
              position: 'relative',
              width: '36px',
              height: '36px',
              background: showNotifDropdown ? '#f5f5f5' : '#fff',
            }}
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#111',
                border: '2px solid #fff',
              }} />
            )}
          </button>

          {/* Notif Dropdown */}
          {showNotifDropdown && (
            <div className="th-notif-dropdown" style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: '360px',
              maxHeight: '440px',
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.06)',
              border: '1px solid #eee',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              zIndex: 100,
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid #f0f0f0',
              }}>
                <span style={{ fontWeight: 600, fontSize: '0.925rem', color: '#111' }}>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    style={{ border: 'none', background: 'none', fontSize: '0.8rem', fontWeight: 500, color: '#888', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <CheckCheck size={14} />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '360px' }}>
                {loadingNotifs ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: '#aaa', fontSize: '0.875rem' }}>Loading...</div>
                ) : notifications.length === 0 ? (
                  <div style={{ padding: '40px 16px', textAlign: 'center', color: '#aaa' }}>
                    <Bell size={22} style={{ opacity: 0.3, margin: '0 auto 8px' }} />
                    <div style={{ fontSize: '0.875rem' }}>No notifications yet</div>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      style={{
                        padding: '14px 18px',
                        borderBottom: '1px solid #f5f5f5',
                        background: notif.read ? 'transparent' : '#fafafa',
                        cursor: 'pointer',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'flex-start',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#f5f5f5'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = notif.read ? 'transparent' : '#fafafa'; }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: notif.read ? 450 : 600, color: '#111' }}>
                            {notif.title}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#aaa', flexShrink: 0, marginLeft: '8px' }}>
                            {formatTimeAgo(notif.createdAt)}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.825rem', color: '#666', lineHeight: 1.45, margin: 0 }}>
                          {notif.message}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDeleteNotification(notif.id, e)}
                        style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: '2px' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div style={{ position: 'relative' }} ref={profileMenuRef}>
          <button
            onClick={() => { setShowProfileMenu((p) => !p); setShowNotifDropdown(false); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px 4px 4px',
              borderRadius: '8px',
              border: '1px solid #eee',
              background: showProfileMenu ? '#f5f5f5' : '#fff',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: '#111',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.75rem',
            }}>
              {initials}
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#333' }}>
              {user?.firstName || 'User'}
            </span>
            <ChevronDown size={14} color="#aaa" />
          </button>

          {showProfileMenu && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: '240px',
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.06)',
              border: '1px solid #eee',
              overflow: 'hidden',
              zIndex: 100,
            }}>
              {/* User info */}
              <div style={{ padding: '16px 18px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: '#111', color: '#fff', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem',
                  }}>
                    {initials}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#111' }}>{displayName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#888' }}>{user?.email}</div>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px',
                  borderRadius: '4px', background: '#f5f5f5', color: '#666',
                  textTransform: 'uppercase', letterSpacing: '0.04em',
                }}>
                  {user?.role}
                </span>
              </div>

              {/* Menu items */}
              {user?.role === 'CANDIDATE' && (
                <button
                  onClick={() => { setShowProfileMenu(false); onNavigate?.('candidate-profile'); }}
                  style={{
                    width: '100%', padding: '12px 18px', border: 'none', background: 'none',
                    display: 'flex', alignItems: 'center', gap: '10px',
                    fontSize: '0.875rem', color: '#333', cursor: 'pointer', textAlign: 'left',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#fafafa'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
                >
                  <UserIcon size={16} color="#888" />
                  My Profile & Resumes
                </button>
              )}

              <button
                onClick={() => { setShowProfileMenu(false); logout(); }}
                style={{
                  width: '100%', padding: '12px 18px', border: 'none', background: 'none',
                  display: 'flex', alignItems: 'center', gap: '10px',
                  fontSize: '0.875rem', color: '#dc2626', cursor: 'pointer', textAlign: 'left',
                  borderTop: '1px solid #f0f0f0',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
              >
                <LogOutIcon size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
