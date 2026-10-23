import React from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/RoleBadge';
import {
  User, Mail, Phone, Calendar, ShieldCheck, 
  Building2, Briefcase, FileCheck, Users, Sparkles, ArrowRight
} from 'lucide-react';

export const DashboardPage = ({ onNavigate }) => {
  const { user } = useAuth();

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Recently';

  const roleName = user?.role || 'CANDIDATE';

  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '48px 20px 80px',
      width: '100%',
    }}>
      
      {/* Role Confirmation Hero Banner */}
      <div className="card-white" style={{
        padding: '42px 36px',
        marginBottom: '28px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Logo Icon */}
        <div style={{ marginBottom: '16px' }}>
          <img
            src="/logo.png"
            alt="TalentHive"
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '20px',
              objectFit: 'cover',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border-light)',
            }}
          />
        </div>

        {/* Role Badge */}
        <div style={{ display: 'inline-flex', marginBottom: '14px' }}>
          <RoleBadge role={roleName} />
        </div>

        {/* Hello Name Only Greeting */}
        <h1 style={{
          fontSize: 'clamp(2rem, 4vw, 2.75rem)',
          fontWeight: 800,
          color: 'var(--primary-black)',
          letterSpacing: '-0.035em',
          lineHeight: 1.2,
        }}>
          Hello, {user?.firstName || 'User'}!
        </h1>
      </div>

      {/* Grid: Account Details & Role Capabilities */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
      }}>
        
        {/* Profile Card */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <User size={18} />
            <span>Account Profile</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="icon-btn" style={{ width: '38px', height: '38px', borderRadius: '10px' }}>
                <User size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Full Name</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="icon-btn" style={{ width: '38px', height: '38px', borderRadius: '10px' }}>
                <Mail size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email Address</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{user?.email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="icon-btn" style={{ width: '38px', height: '38px', borderRadius: '10px' }}>
                <Phone size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Contact Phone</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{user?.phone || 'Not provided'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="icon-btn" style={{ width: '38px', height: '38px', borderRadius: '10px' }}>
                <Calendar size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Registered Date</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{formattedDate}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Role Privileges Card */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={18} />
            <span>Authorized Scope: {roleName}</span>
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
            System capabilities enabled for your current role:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {roleName === 'CANDIDATE' && (
              <>
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <User size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Candidate Profile & Skills</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Manage skills, education, and resume portfolio</div>
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <Briefcase size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Job & Opportunity Matching</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Explore creative, technical, and workforce openings</div>
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <FileCheck size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Application Submissions</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Track review status and interviews</div>
                  </div>
                </div>
              </>
            )}

            {roleName === 'EMPLOYER' && (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('company-profile')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onNavigate && onNavigate('company-profile');
                    }
                  }}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--primary-black)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  title="Open Company Profile & Branding"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'var(--primary-black)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Building2 size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary-black)' }}>
                        Company Profile & Branding
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Manage company details, logo, industry, and contact info
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: 'var(--primary-black)',
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                  }}>
                    <span>Manage</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <Briefcase size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Workforce Requisitions</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Create and manage job postings and hiring requirements</div>
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <Users size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Candidate Review & Selection</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Review matched applicants and schedule interviews</div>
                  </div>
                </div>
              </>
            )}

            {roleName === 'ADMIN' && (
              <>
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <Users size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>User & Account Governance</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Oversee all candidate, employer, and admin accounts</div>
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <ShieldCheck size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Role-Based Access Control (RBAC)</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Enforce Spring Security authorization and policies</div>
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <Briefcase size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Platform Operations & Requisitions</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>System metrics, audit trails, and data integrity</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
