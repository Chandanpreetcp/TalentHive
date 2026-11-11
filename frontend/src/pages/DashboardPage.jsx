import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/RoleBadge';
import {
  User, Mail, Phone, Calendar, ShieldCheck, 
  Building2, Briefcase, FileCheck, Users, Sparkles, ArrowRight,
  Search, MapPin, CheckCircle2, ChevronRight, ExternalLink
} from 'lucide-react';

export const DashboardPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const [quickQuery, setQuickQuery] = useState('');
  const [quickLoc, setQuickLoc] = useState('');

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Recently';

  const roleName = user?.role || 'CANDIDATE';

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('job-feed');
    }
  };

  return (
    <div style={{
      maxWidth: '1040px',
      margin: '0 auto',
      padding: '40px 20px 80px',
      width: '100%',
    }}>
      
      {/* ============================================================ */}
      {/* CANDIDATE DASHBOARD (INDEED-INSPIRED HERO & SEARCH)           */}
      {/* ============================================================ */}
      {roleName === 'CANDIDATE' && (
        <>
          {/* Welcome & Dual Search Banner */}
          <div className="card-white" style={{
            padding: '36px 32px',
            marginBottom: '28px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
            }}>
              <div>
                <div style={{ display: 'inline-flex', marginBottom: '8px' }}>
                  <RoleBadge role={roleName} />
                </div>
                <h1 style={{
                  fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)',
                  fontWeight: 800,
                  color: 'var(--primary-black)',
                  letterSpacing: '-0.035em',
                  lineHeight: 1.2,
                  margin: 0,
                }}>
                  Welcome back, {user?.firstName || 'Candidate'}!
                </h1>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '6px', margin: '6px 0 0' }}>
                  Find your next opportunity or keep your profile updated for verified recruiters.
                </p>
              </div>

              {/* Avatar Initial Pill */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '6px 16px 6px 6px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--primary-black)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1rem',
                  fontFamily: 'var(--font-display)',
                }}>
                  {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'C'}
                </div>
                <div>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {user?.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Indeed-Style Dual Search Box on Dashboard */}
            <form onSubmit={handleQuickSearch} style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--bg-canvas)',
              padding: '6px',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px solid var(--border-light)',
            }}>
              {/* "What" Input */}
              <div style={{
                flex: '1 1 240px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
              }}>
                <Search size={18} color="var(--primary-black)" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Job title, keywords, or company"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.9rem',
                    fontFamily: 'var(--font-sans)',
                    color: 'var(--text-main)',
                    background: 'transparent',
                  }}
                />
              </div>

              {/* "Where" Input */}
              <div style={{
                flex: '1 1 220px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
              }}>
                <MapPin size={18} color="var(--primary-black)" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="City, state, or 'Remote'"
                  value={quickLoc}
                  onChange={(e) => setQuickLoc(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.9rem',
                    fontFamily: 'var(--font-sans)',
                    color: 'var(--text-main)',
                    background: 'transparent',
                  }}
                />
              </div>

              {/* Find Jobs Submit Button */}
              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  padding: '12px 24px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                <span>Find Jobs</span>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>

          {/* Quick Metrics & Highlights Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}>
            <div className="card-white" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>
                Profile Status
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-black)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} color="var(--accent-green)" />
                <span>Active & Ready</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Resume visible to recruiters
              </div>
            </div>

            <div className="card-white" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>
                Job Feed Explorer
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-black)' }}>
                100% Verified
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Direct employer postings
              </div>
            </div>

            <div className="card-white" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>
                Easy Apply
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-black)' }}>
                1-Click Apply
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Auto-fill from profile resume
              </div>
            </div>
          </div>
        </>
      )}

      {/* ============================================================ */}
      {/* EMPLOYER / ADMIN DASHBOARD HERO                              */}
      {/* ============================================================ */}
      {roleName !== 'CANDIDATE' && (
        <div className="card-white" style={{
          padding: '36px 32px',
          marginBottom: '28px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <div style={{ display: 'inline-flex', marginBottom: '8px' }}>
                <RoleBadge role={roleName} />
              </div>
              <h1 style={{
                fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)',
                fontWeight: 800,
                color: 'var(--primary-black)',
                letterSpacing: '-0.035em',
                lineHeight: 1.2,
                margin: 0,
              }}>
                {roleName === 'EMPLOYER' ? 'Employer Operations Hub' : 'System Administration Console'}
              </h1>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '6px', margin: '6px 0 0' }}>
                {roleName === 'EMPLOYER'
                  ? 'Manage company identity, workforce requisitions, and explore the talent feed.'
                  : 'Manage system users, access policies, and audit platform activity.'}
              </p>
            </div>

            {/* Avatar Initial Pill */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 16px 6px 6px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-light)',
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'var(--primary-black)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1rem',
                fontFamily: 'var(--font-display)',
              }}>
                {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'E'}
              </div>
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {user?.firstName} {user?.lastName}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {user?.email}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* GRID: ACTIONS & ROLE CAPABILITIES                            */}
      {/* ============================================================ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
      }}>
        
        {/* Left Column: Authorized Scope & Primary Actions */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={18} />
            <span>Core Capabilities & Hub</span>
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Key modules and workflows available for your current account:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {roleName === 'CANDIDATE' && (
              <>
                {/* 1. Candidate Profile & Resume */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('candidate-profile')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('candidate-profile');
                    }
                  }}
                  style={{
                    padding: '16px',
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
                  title="Open Candidate Profile & Resume"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--primary-black)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <User size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Candidate Profile & Resume
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Manage bio, work history, education, skills, and preferences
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
                    flexShrink: 0,
                  }}>
                    <span>Edit</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                {/* 2. Job & Opportunity Matching */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('job-feed')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('job-feed');
                    }
                  }}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-medium)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  title="Explore Indeed-style Job Feed"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--bg-canvas)',
                      color: 'var(--primary-black)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid var(--border-light)',
                    }}>
                      <Briefcase size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Find Jobs & Opportunities
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Search open positions, filter by location & remote, and 1-click apply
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
                    flexShrink: 0,
                  }}>
                    <span>Search</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                {/* 3. Application Submissions */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('applications')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('applications');
                    }
                  }}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-medium)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  title="Track Applied Jobs & Review Status"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--bg-canvas)',
                      color: 'var(--primary-black)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid var(--border-light)',
                    }}>
                      <FileCheck size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Application Submissions & Status
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Track review progress, employer callbacks, and interview requests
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
                    flexShrink: 0,
                  }}>
                    <span>Track</span>
                    <ArrowRight size={13} />
                  </div>
                </div>
              </>
            )}

            {roleName === 'EMPLOYER' && (
              <>
                {/* 1. Company Profile & Branding */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('company-profile')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('company-profile');
                    }
                  }}
                  style={{
                    padding: '16px',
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
                  title="Open Company Page & Branding"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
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
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Company Page & Branding
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Manage company profile, logo, headquarters, and culture overview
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
                    flexShrink: 0,
                  }}>
                    <span>Manage</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                {/* 2. Workforce Requirements Management */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('workforce-requirements')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('workforce-requirements');
                    }
                  }}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-medium)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  title="Open Workforce Requirements Management"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--bg-canvas)',
                      color: 'var(--primary-black)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid var(--border-light)',
                    }}>
                      <Briefcase size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Job Openings & Requirements
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Create, edit, publish, and track hiring openings and talent demand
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
                    flexShrink: 0,
                  }}>
                    <span>Manage</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                {/* 3. Explore Feed */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('job-feed')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigate) onNavigate('job-feed');
                    }
                  }}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                  }}
                  title="Preview Public Job Feed"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ExternalLink size={18} color="var(--text-secondary)" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Public Job Feed Preview</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>See how your job openings appear to candidates</div>
                    </div>
                  </div>
                  <ChevronRight size={15} color="var(--text-secondary)" />
                </div>
              </>
            )}

            {roleName === 'ADMIN' && (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('admin')}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--primary-black)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  title="Open Admin Center"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--primary-black)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        TalentHive Admin Control Center
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Company verification, job moderation, user status, disputes & audit trail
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
                    flexShrink: 0,
                  }}>
                    <span>Open Portal</span>
                    <ArrowRight size={13} />
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate && onNavigate('admin')}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Users size={18} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>User & Account Governance</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Oversee candidate, employer, and system accounts</div>
                    </div>
                  </div>
                  <ChevronRight size={15} color="var(--text-secondary)" />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Account Profile Details */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <User size={18} />
            <span>Account Details</span>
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

      </div>

    </div>
  );
};

export default DashboardPage;
