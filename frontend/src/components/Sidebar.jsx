import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Shield, Briefcase, Building2,
  Compass, FileCheck, User, ChevronLeft, ChevronRight,
  GraduationCap, Layers, BookOpen, X
} from 'lucide-react';

export const Sidebar = ({ currentView, onNavigate, collapsed, onToggleCollapse, mobileOpen = false, onCloseMobile }) => {
  const { user } = useAuth();
  const role = user?.role || 'CANDIDATE';

  const getNavItems = () => {
    if (role === 'ADMIN') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'admin', label: 'Admin Center', icon: Shield },
        { id: 'workforce-requirements', label: 'Requisitions', icon: Briefcase },
        { id: 'company-profile', label: 'Organization', icon: Building2 },
        { id: 'job-feed', label: 'Job Feed', icon: Compass },
        { id: 'internships', label: 'Internships', icon: GraduationCap },
        { id: 'trainings', label: 'Trainings', icon: Layers },
        { id: 'courses', label: 'Courses', icon: BookOpen },
      ];
    }
    if (role === 'EMPLOYER') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'workforce-requirements', label: 'Job Openings', icon: Briefcase },
        { id: 'company-profile', label: 'Company Page', icon: Building2 },
        { id: 'job-feed', label: 'Job Feed', icon: Compass },
      ];
    }
    return [
      { id: 'job-feed', label: 'Find Jobs', icon: Compass },
      { id: 'internships', label: 'Internships', icon: GraduationCap },
      { id: 'trainings', label: 'Trainings', icon: Layers },
      { id: 'courses', label: 'Courses', icon: BookOpen },
      { id: 'applications', label: 'Applications', icon: FileCheck },
      { id: 'candidate-profile', label: 'Profile & Resumes', icon: User },
      { id: 'dashboard', label: 'Career Hub', icon: LayoutDashboard },
    ];
  };

  const navItems = getNavItems();
  const isCollapsed = collapsed && !mobileOpen;
  const width = isCollapsed ? 64 : 220;

  return (
    <aside className={`th-sidebar ${mobileOpen ? 'th-sidebar-open' : ''}`} style={{
      width: `${width}px`,
      minWidth: `${width}px`,
      height: '100vh',
      position: 'sticky',
      top: 0,
      background: '#fff',
      borderRight: '1px solid #eee',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      zIndex: 50,
      userSelect: 'none',
    }}>
      {/* Top */}
      <div>
        {/* Brand */}
        <div style={{
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          padding: isCollapsed ? '0' : '0 16px',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <div
            onClick={() => { onNavigate('dashboard'); onCloseMobile?.(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
            }}
            title="TalentHive Home"
          >
            <img
              src="/logo.png"
              alt="TalentHive"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            {!isCollapsed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1rem',
                  letterSpacing: '-0.03em',
                  color: '#111',
                }}>
                  TalentHive
                </span>
                <span style={{
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: role === 'ADMIN' ? '#111' : '#f5f5f5',
                  color: role === 'ADMIN' ? '#fff' : '#666',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>
                  {role}
                </span>
              </div>
            )}
          </div>

          {!isCollapsed && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="icon-btn th-sidebar-close-btn"
              aria-label="Close navigation menu"
              style={{ width: '30px', height: '30px' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Nav Items */}
        <div style={{ padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); onCloseMobile?.(); }}
                title={isCollapsed ? item.label : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: isCollapsed ? '10px 0' : '9px 12px',
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  borderRadius: '8px',
                  background: isActive ? '#f5f5f5' : 'transparent',
                  color: isActive ? '#111' : '#777',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 450,
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#fafafa';
                    e.currentTarget.style.color = '#333';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#777';
                  }
                }}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!isCollapsed && (
                  <span>{item.label}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom: Collapse */}
      <div className="th-sidebar-collapse-wrap" style={{ padding: '12px 8px', borderTop: '1px solid #f0f0f0' }}>
        <button
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand' : 'Collapse'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            width: '100%',
            padding: '8px 0',
            background: 'none',
            border: 'none',
            color: '#aaa',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 450,
            borderRadius: '6px',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.color = '#555'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#aaa'; }}
        >
          {isCollapsed ? <ChevronRight size={16} /> : (
            <>
              <ChevronLeft size={16} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
