import React from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from './RoleBadge';
import { LogOut } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      background: 'rgba(255, 255, 255, 0.94)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-light)',
      padding: '14px 28px',
      transition: 'var(--transition)',
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
      }}>
        {/* Left: Brand with Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src="/logo.png"
            alt="TalentHive Logo"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '11px',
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
        </div>

        {/* Right: User Role Capsule & Sign Out */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '5px 12px 5px 6px',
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

              <div style={{ textAlign: 'left' }}>
                <div style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  lineHeight: 1.2,
                }}>
                  {user.firstName} {user.lastName}
                </div>
                <div style={{ marginTop: '2px' }}>
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="icon-btn"
              title="Sign Out"
              aria-label="Sign out"
              style={{ width: '40px', height: '40px', borderRadius: '50%' }}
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
