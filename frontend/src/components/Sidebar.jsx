import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Shield, Briefcase, Building2,
  Compass, FileCheck, User, ChevronLeft, ChevronRight
} from 'lucide-react';

export const Sidebar = ({ currentView, onNavigate, collapsed, onToggleCollapse }) => {
  const { user } = useAuth();
  const role = user?.role || 'CANDIDATE';

  const getNavItems = () => {
    if (role === 'ADMIN') {
      return [
        { id: 'dashboard', label: 'Executive Cockpit', icon: LayoutDashboard },
        { id: 'admin', label: 'Admin Center', icon: Shield },
        { id: 'workforce-requirements', label: 'Requisitions', icon: Briefcase },
        { id: 'company-profile', label: 'Platform Organization', icon: Building2 },
        { id: 'job-feed', label: 'Explore Job Feed', icon: Compass },
      ];
    }
    if (role === 'EMPLOYER') {
      return [
        { id: 'dashboard', label: 'Hiring Dashboard', icon: LayoutDashboard },
        { id: 'workforce-requirements', label: 'Job Openings', icon: Briefcase },
        { id: 'company-profile', label: 'Company Page', icon: Building2 },
        { id: 'job-feed', label: 'Explore Talent Feed', icon: Compass },
      ];
    }
    // Candidate
    return [
      { id: 'job-feed', label: 'Find Jobs', icon: Compass },
      { id: 'applications', label: 'My Applications', icon: FileCheck },
      { id: 'candidate-profile', label: 'Profile & Resumes', icon: User },
      { id: 'dashboard', label: 'Career Dashboard', icon: LayoutDashboard },
    ];
  };

  const navItems = getNavItems();
  const width = collapsed ? 64 : 240;

  return (
    <aside style={{
      width: `${width}px`,
      minWidth: `${width}px`,
      height: '100vh',
      position: 'sticky',
      top: 0,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-light)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      zIndex: 50,
      userSelect: 'none',
    }}>
      {/* Top: Brand Header */}
      <div>
        <div style={{
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? '0' : '0 16px',
          borderBottom: '1px solid var(--border-light)',
        }}>
          <div
            onClick={() => onNavigate('dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              width: '100%',
            }}
            title="TalentHive Home"
          >
            <img
              src="/logo.png"
              alt="TalentHive"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            {!collapsed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  letterSpacing: '-0.025em',
                  color: 'var(--text-main)',
                  whiteSpace: 'nowrap',
                }}>
                  TalentHive
                </span>
                <span style={{
                  fontSize: '0.62rem',
                  fontWeight: 600,
                  padding: '2px 6px',
                  borderRadius: '3px',
                  background: role === 'ADMIN' ? '#0f172a' : '#f1f5f9',
                  color: role === 'ADMIN' ? '#ffffff' : '#0f172a',
                  border: '1px solid var(--border-light)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  whiteSpace: 'nowrap',
                }}>
                  {role}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items List */}
        <div style={{ padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {!collapsed && (
            <div style={{
              fontSize: '0.66rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              padding: '4px 10px 6px',
            }}>
              Navigation
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isSelected = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: collapsed ? '10px 0' : '8px 12px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  borderRadius: 'var(--radius-xs)',
                  background: isSelected ? 'var(--bg-surface-secondary)' : 'transparent',
                  color: isSelected ? 'var(--text-main)' : 'var(--text-secondary)',
                  border: 'none',
                  borderLeft: isSelected ? '3px solid var(--primary-black)' : '3px solid transparent',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: isSelected ? 600 : 500,
                  transition: 'var(--transition-fast)',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'var(--bg-canvas)';
                    e.currentTarget.style.color = 'var(--text-main)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                <Icon size={17} style={{ flexShrink: 0, color: isSelected ? 'var(--text-main)' : 'var(--text-muted)' }} />
                {!collapsed && (
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom: Only the Collapse Toggle (Profile & Signout are on Top Right) */}
      <div style={{
        padding: '10px 8px',
        borderTop: '1px solid var(--border-light)',
      }}>
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            width: '100%',
            padding: '7px 0',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '0.74rem',
            fontWeight: 500,
            borderRadius: 'var(--radius-xs)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--bg-canvas)';
            e.currentTarget.style.color = 'var(--text-main)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'none';
            e.currentTarget.style.color = 'var(--text-muted)';
          }}
        >
          {collapsed ? (
            <ChevronRight size={15} />
          ) : (
            <>
              <ChevronLeft size={15} />
              <span>Collapse Sidebar</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
