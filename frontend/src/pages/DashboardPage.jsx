import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';
import { workforceRequirementApi } from '../api/workforceRequirementApi';
import { jobApi } from '../api/jobApi';
import { applicationApi } from '../api/applicationApi';
import { companyProfileApi } from '../api/companyProfileApi';
import {
  Building2, Briefcase, Users, ShieldCheck, TrendingUp,
  CheckCircle2, Plus, ArrowRight, Search, MapPin, RefreshCw,
  Check, User
} from 'lucide-react';

export const DashboardPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const roleName = user?.role || 'CANDIDATE';

  // State for live data
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [companyProfile, setCompanyProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  // Search state for candidate
  const [quickQuery, setQuickQuery] = useState('');
  const [quickLoc, setQuickLoc] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const loadDashboardData = async () => {
    try {
      if (roleName === 'ADMIN') {
        const [mRes, cRes, jRes, aRes] = await Promise.all([
          adminApi.getMetrics().catch(() => ({ data: null })),
          adminApi.getCompanies().catch(() => ({ data: [] })),
          adminApi.getJobs().catch(() => ({ data: [] })),
          adminApi.getAuditLogs().catch(() => ({ data: [] })),
        ]);
        setMetrics(mRes?.data || null);
        setCompanies(cRes?.data || []);
        setJobs(jRes?.data || []);
        setAuditLogs((aRes?.data || []).slice(0, 5));
      } else if (roleName === 'EMPLOYER') {
        const [reqRes, compRes] = await Promise.all([
          workforceRequirementApi.getRequirements().catch(() => ({ data: [] })),
          companyProfileApi.getProfile().catch(() => ({ data: null })),
        ]);
        setRequirements(reqRes?.data || []);
        setCompanyProfile(compRes?.data || null);
      } else {
        // Candidate
        const [jRes, appRes] = await Promise.all([
          jobApi.getAllJobs().catch(() => ({ data: [] })),
          applicationApi.getMyApplications().catch(() => ({ data: [] })),
        ]);
        setJobs(jRes?.data || []);
        setApplications(appRes?.data || []);
      }
    } catch (err) {
      console.warn('Dashboard data fetch warning:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadDashboardData();
  }, [roleName]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    showToast('Dashboard data refreshed');
  };

  const handleQuickVerifyCompany = async (companyId, companyName) => {
    try {
      await adminApi.updateCompanyVerification(companyId, {
        status: 'VERIFIED',
        notes: 'Direct 1-click verification from Admin Command Dashboard',
      });
      showToast(`Company "${companyName}" verified successfully`);
      loadDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification update failed');
    }
  };

  const pendingCompanies = companies.filter(
    (c) => (c.verificationStatus || '').toUpperCase() === 'PENDING'
  );

  return (
    <div
      className="th-page-container"
      style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '36px 32px 80px',
        width: '100%',
      }}
    >
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '28px',
          right: '28px',
          background: '#111',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '10px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          fontSize: '0.875rem',
          fontWeight: 500,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <CheckCircle2 size={16} color="#16a34a" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. ADMIN EXECUTIVE COMMAND COCKPIT                                        */}
      {/* ========================================================================= */}
      {roleName === 'ADMIN' && (
        <div>
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '28px',
            paddingBottom: '20px',
            borderBottom: '1px solid #eee',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  background: '#111',
                  color: '#fff',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}>
                  Platform Operator
                </span>
                <span style={{ fontSize: '0.8rem', color: '#888', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
                  Systems Operational
                </span>
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
                Executive Cockpit
              </h1>
              <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
                Real-time governance overview, pending employer verifications, requisition moderation, and audit stream.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 14px' }}
                title="Sync live records from server"
              >
                <RefreshCw size={14} className={refreshing ? 'spinner' : ''} />
                <span>{refreshing ? 'Syncing...' : 'Sync Data'}</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 16px' }}
              >
                <Plus size={14} />
                <span>Create Requirement</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('admin')}
                className="btn btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 14px' }}
              >
                <span>Admin Center &rarr;</span>
              </button>
            </div>
          </div>

          {/* 4 Executive KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}>
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                  Total Platform Users
                </span>
                <Users size={16} color="#aaa" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {metrics?.totalUsers ?? '...'}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                {metrics?.candidateCount ?? 0} candidates • {metrics?.employerCount ?? 0} employers
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                  Registered Employers
                </span>
                <Building2 size={16} color="#aaa" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span>{metrics?.totalCompanies ?? companies.length}</span>
                {pendingCompanies.length > 0 && (
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    background: '#fef3c7',
                    color: '#92400e',
                  }}>
                    {pendingCompanies.length} pending
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                {metrics?.verifiedCompanies ?? companies.filter(c => (c.verificationStatus || '').toUpperCase() === 'VERIFIED').length} verified partner accounts
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                  Active Job Requisitions
                </span>
                <Briefcase size={16} color="#aaa" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {metrics?.activeJobs ?? jobs.filter(j => j.status === 'POSTED').length}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                {jobs.filter(j => j.postingTarget === 'FOR_TALENTHIVE').length} TalentHive fulfillment • {jobs.filter(j => j.postingTarget !== 'FOR_TALENTHIVE').length} public feeds
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                  Applications Pipeline
                </span>
                <TrendingUp size={16} color="#aaa" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {metrics?.totalApplications ?? 0}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                {metrics?.applicationConversionRate ?? 18.5}% interview conversion rate
              </div>
            </div>
          </div>

          {/* 2-Column Responsive Operational Grid */}
          <div className="th-admin-two-col">
            
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Employer Verification Queue */}
              <div style={{
                background: '#fff',
                border: '1px solid #eee',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <Building2 size={16} />
                      <span>Employer Verification Queue</span>
                      {pendingCompanies.length > 0 && (
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          background: '#fef3c7',
                          color: '#92400e',
                        }}>
                          {pendingCompanies.length} Action Needed
                        </span>
                      )}
                    </h2>
                    <p style={{ fontSize: '0.85rem', color: '#777', margin: 0 }}>
                      Companies awaiting corporate identity validation before posting publicly.
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate && onNavigate('admin')}
                    style={{ fontSize: '0.85rem', fontWeight: 500, color: '#111', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View All &rarr;
                  </button>
                </div>

                {pendingCompanies.length === 0 ? (
                  <div style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    background: '#fafafa',
                    borderRadius: '10px',
                    border: '1px dashed #e5e5e5',
                  }}>
                    <CheckCircle2 size={24} color="#16a34a" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: 600, fontSize: '0.925rem', color: '#111' }}>
                      Verification Queue Clear
                    </div>
                    <div style={{ fontSize: '0.825rem', color: '#777', marginTop: '4px' }}>
                      All registered employer organizations are verified and compliant.
                    </div>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                      <thead>
                        <tr>
                          <th>Company</th>
                          <th>Industry</th>
                          <th>Contact</th>
                          <th style={{ textAlign: 'right' }}>Direct Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingCompanies.slice(0, 5).map((comp) => (
                          <tr key={comp.id}>
                            <td>
                              <div style={{ fontWeight: 600, color: '#111' }}>{comp.companyName}</div>
                              <div style={{ fontSize: '0.8rem', color: '#888' }}>{comp.companySize || 'Size N/A'}</div>
                            </td>
                            <td style={{ color: '#555' }}>
                              {comp.industry || 'General Industry'}
                            </td>
                            <td style={{ color: '#555', fontSize: '0.825rem' }}>
                              {comp.contactEmail || comp.employerEmail}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                onClick={() => handleQuickVerifyCompany(comp.id, comp.companyName)}
                                className="btn btn-primary"
                                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                              >
                                <Check size={13} />
                                <span>Verify</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Recent Workforce Requisitions */}
              <div style={{
                background: '#fff',
                border: '1px solid #eee',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Briefcase size={16} />
                      <span>Recent Workforce Requisitions</span>
                    </h2>
                    <p style={{ fontSize: '0.85rem', color: '#777', margin: 0 }}>
                      Latest open requisitions submitted by verified employers.
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate && onNavigate('workforce-requirements')}
                    style={{ fontSize: '0.85rem', fontWeight: 500, color: '#111', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Manage Requisitions &rarr;
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr>
                        <th>Job Title & Position</th>
                        <th>Target</th>
                        <th>Openings</th>
                        <th style={{ textAlign: 'right' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.slice(0, 5).map((j) => (
                        <tr key={j.id}>
                          <td>
                            <div style={{ fontWeight: 600, color: '#111' }}>{j.title}</div>
                            <div style={{ fontSize: '0.8rem', color: '#888' }}>
                              {j.companyName || 'TalentHive Direct'} • {j.department || 'Engineering'}
                            </div>
                          </td>
                          <td>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 500,
                              padding: '3px 9px',
                              borderRadius: '9999px',
                              background: j.postingTarget === 'FOR_TALENTHIVE' ? '#f5f3ff' : '#f5f5f5',
                              color: j.postingTarget === 'FOR_TALENTHIVE' ? '#7c3aed' : '#333',
                            }}>
                              {j.postingTarget === 'FOR_TALENTHIVE' ? 'TalentHive Only' : 'Candidates & TalentHive'}
                            </span>
                          </td>
                          <td style={{ color: '#555' }}>
                            {j.openings || 1} open
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              padding: '3px 9px',
                              borderRadius: '9999px',
                              background: '#f0fdf4',
                              color: '#16a34a',
                            }}>
                              {j.status || 'ACTIVE'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Pipeline Funnel */}
              <div style={{
                background: '#fff',
                border: '1px solid #eee',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={16} />
                  <span>Platform Application Funnel</span>
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#777', margin: '0 0 16px 0' }}>
                  Live candidate stage distribution across all requisitions.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { stage: 'Applied', count: metrics?.totalApplications ?? 0, bg: '#111', text: '#fff' },
                    { stage: 'Under Review', count: metrics?.underReviewApplications ?? 0, bg: '#333', text: '#fff' },
                    { stage: 'Shortlisted', count: metrics?.shortlistedApplications ?? 0, bg: '#555', text: '#fff' },
                    { stage: 'Interviews Requested', count: metrics?.interviewScheduledApplications ?? 0, bg: '#777', text: '#fff' },
                    { stage: 'Offers Extended', count: metrics?.offeredApplications ?? 0, bg: '#999', text: '#fff' },
                    { stage: 'Accepted / Hired', count: metrics?.hiredApplications ?? 0, bg: '#16a34a', text: '#fff' },
                  ].map((f, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: '#fafafa',
                      borderRadius: '8px',
                    }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#333' }}>{f.stage}</span>
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        padding: '2px 9px',
                        borderRadius: '9999px',
                        background: f.bg,
                        color: f.text,
                        minWidth: '28px',
                        textAlign: 'center',
                      }}>
                        {f.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Audit Trail */}
              <div style={{
                background: '#fff',
                border: '1px solid #eee',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} />
                  <span>Security & Compliance Trail</span>
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#777', margin: '0 0 16px 0' }}>
                  Audit log of platform governance events.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {auditLogs.length === 0 ? (
                    <div style={{ fontSize: '0.85rem', color: '#aaa', padding: '16px 0', textAlign: 'center' }}>
                      No recent audit events recorded.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} style={{
                        paddingBottom: '12px',
                        borderBottom: '1px solid #f5f5f5',
                        fontSize: '0.875rem',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                          <span style={{ fontWeight: 600, color: '#111' }}>
                            {log.action?.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#aaa' }}>
                            {log.createdAt ? new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.825rem', color: '#666' }}>
                          {log.summary || log.details || `Performed by ${log.actorEmail}`}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => onNavigate && onNavigate('admin')}
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '14px', fontSize: '0.85rem', padding: '9px' }}
                >
                  <span>Open Full Audit Trail</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. EMPLOYER HIRING & WORKFORCE DASHBOARD                                  */}
      {/* ========================================================================= */}
      {roleName === 'EMPLOYER' && (
        <div>
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '28px',
            paddingBottom: '20px',
            borderBottom: '1px solid #eee',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  background: '#111',
                  color: '#fff',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}>
                  Employer Workspace
                </span>
                <span style={{ fontSize: '0.85rem', color: '#666', fontWeight: 500 }}>
                  {companyProfile?.companyName || 'Corporate Partner'}
                </span>
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
                Workforce Hiring Dashboard
              </h1>
              <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
                Track requisition progress, manage applicants, and fulfill workforce demand.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '9px 18px' }}
              >
                <Plus size={14} />
                <span>Post Requirement</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('company-profile')}
                className="btn btn-secondary"
                style={{ fontSize: '0.85rem', padding: '9px 16px' }}
              >
                <span>Edit Company Page</span>
              </button>
            </div>
          </div>

          {/* 4 Employer KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}>
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Active Openings
              </span>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {requirements.filter(r => r.status === 'POSTED').length}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                {requirements.length} total requirements recorded
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Drafts in Progress
              </span>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {requirements.filter(r => r.status === 'DRAFT').length}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Awaiting final review & publishing
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Verification Status
              </span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#16a34a', margin: '12px 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} />
                <span>{companyProfile?.verificationStatus || 'VERIFIED'}</span>
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Authorized corporate posting status
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Public Presence
              </span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111', margin: '12px 0 4px' }}>
                Active on Feed
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Visible to talent community
              </div>
            </div>
          </div>

          {/* Active Requirements List */}
          <div style={{
            background: '#fff',
            border: '1px solid #eee',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            marginBottom: '32px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0' }}>
                  Active Job Requisitions & Talent Demand
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#777', margin: 0 }}>
                  Manage applicants, update postings, and extend offers.
                </p>
              </div>

              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-secondary"
                style={{ fontSize: '0.825rem', padding: '6px 14px' }}
              >
                <span>Full Workspace &rarr;</span>
              </button>
            </div>

            {requirements.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center', background: '#fafafa', borderRadius: '10px' }}>
                <Briefcase size={28} color="#aaa" style={{ margin: '0 auto 10px' }} />
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111' }}>No Requirements Posted Yet</div>
                <p style={{ fontSize: '0.85rem', color: '#666', maxWidth: '420px', margin: '6px auto 16px', lineHeight: 1.5 }}>
                  Create your first workforce requirement to start receiving verified candidates directly on TalentHive.
                </p>
                <button
                  onClick={() => onNavigate && onNavigate('workforce-requirements')}
                  className="btn btn-primary"
                  style={{ fontSize: '0.85rem', padding: '8px 18px' }}
                >
                  <Plus size={14} />
                  <span>Create First Requirement</span>
                </button>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr>
                      <th>Job Role</th>
                      <th>Department & Type</th>
                      <th>Destination</th>
                      <th>Openings</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requirements.slice(0, 6).map((req) => (
                      <tr key={req.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#111' }}>{req.title}</div>
                          <div style={{ fontSize: '0.8rem', color: '#888' }}>{req.designation || req.department}</div>
                        </td>
                        <td style={{ color: '#555' }}>
                          {req.opportunityType || 'Full-time'}
                        </td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            background: req.postingTarget === 'FOR_TALENTHIVE' ? '#f5f3ff' : '#f5f5f5',
                            color: req.postingTarget === 'FOR_TALENTHIVE' ? '#7c3aed' : '#333',
                          }}>
                            {req.postingTarget === 'FOR_TALENTHIVE' ? 'TalentHive Only' : 'Candidates & TalentHive'}
                          </span>
                        </td>
                        <td style={{ color: '#555' }}>
                          {req.openings || 1} open
                        </td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            background: req.status === 'POSTED' ? '#f0fdf4' : '#fefce8',
                            color: req.status === 'POSTED' ? '#16a34a' : '#ca8a04',
                          }}>
                            {req.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={() => onNavigate && onNavigate('workforce-requirements')}
                            className="btn btn-secondary"
                            style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                          >
                            <span>Manage</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. CANDIDATE CAREER & DISCOVERY DASHBOARD                                */}
      {/* ========================================================================= */}
      {roleName === 'CANDIDATE' && (
        <div>
          {/* Welcome & Search Banner */}
          <div
            className="th-card-pad"
            style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '16px',
              padding: '32px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              marginBottom: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
              <div>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  background: '#f5f5f5',
                  color: '#444',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  display: 'inline-block',
                  marginBottom: '8px',
                }}>
                  Candidate Workspace
                </span>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
                  Welcome back, {user?.firstName || 'Candidate'}
                </h1>
                <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
                  Discover verified opportunities, track application statuses, and keep your resume up to date.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => onNavigate && onNavigate('candidate-profile')}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem', padding: '9px 16px' }}
                >
                  <User size={14} />
                  <span>Update Profile & Resumes</span>
                </button>
              </div>
            </div>

            {/* Quick Search */}
            <form onSubmit={(e) => { e.preventDefault(); onNavigate && onNavigate('job-feed'); }} style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              background: '#fafafa',
              padding: '8px',
              borderRadius: '12px',
              border: '1px solid #e5e5e5',
            }}>
              <div style={{
                flex: '1 1 200px',
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                background: '#fff',
                borderRadius: '8px',
                border: '1px solid #e5e5e5',
              }}>
                <Search size={16} color="#aaa" />
                <input
                  type="text"
                  placeholder="Job title, keywords, or company..."
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.925rem', fontWeight: 400, background: 'transparent' }}
                />
              </div>

              <div style={{
                flex: '1 1 200px',
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                background: '#fff',
                borderRadius: '8px',
                border: '1px solid #e5e5e5',
              }}>
                <MapPin size={16} color="#aaa" />
                <input
                  type="text"
                  placeholder="Location or 'Remote'..."
                  value={quickLoc}
                  onChange={(e) => setQuickLoc(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.925rem', fontWeight: 400, background: 'transparent' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '10px 24px', fontSize: '0.875rem' }}
              >
                <span>Find Jobs</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

          {/* 3 Candidate Quick Metrics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}>
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Applications Submitted
              </span>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#111', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {applications.length}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Track interview and review status
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Interviews Requested
              </span>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#16a34a', margin: '8px 0 4px', letterSpacing: '-0.03em' }}>
                {applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').length}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Active recruiter callbacks
              </div>
            </div>

            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '22px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 500, color: '#777' }}>
                Profile Status
              </span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111', margin: '12px 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} color="#16a34a" />
                <span>Verified & Ready</span>
              </div>
              <div style={{ fontSize: '0.825rem', color: '#666' }}>
                Auto-fill resume enabled
              </div>
            </div>
          </div>

          {/* Recommended Jobs */}
          <div
            className="th-card-pad"
            style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 4px 0' }}>
                  Recommended Openings For You
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#777', margin: 0 }}>
                  Verified enterprise opportunities matching platform demand.
                </p>
              </div>

              <button
                onClick={() => onNavigate && onNavigate('job-feed')}
                style={{ fontSize: '0.85rem', fontWeight: 500, color: '#111', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Explore All Opportunities &rarr;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {jobs.slice(0, 5).map((j) => (
                <div
                  key={j.id}
                  style={{
                    padding: '16px 20px',
                    borderRadius: '12px',
                    border: '1px solid #eee',
                    background: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px',
                    transition: 'border-color 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#d4d4d4';
                    e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#eee';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Left: Avatar + Title & Company info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 260px', minWidth: 0 }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      background: '#111',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      flexShrink: 0,
                    }}>
                      {(j.companyName || 'T').charAt(0)}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.925rem', color: '#111' }}>
                          {j.companyName || 'TalentHive Partner'}
                        </span>
                        <CheckCircle2 size={13} color="#16a34a" />
                        <span style={{ fontSize: '0.78rem', color: '#888' }}>
                          • {j.department || 'Tech'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#222', margin: '2px 0' }}>
                        {j.title}
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#666', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span>📍 {j.location || 'Remote'}</span>
                        <span>•</span>
                        <span>{j.openings || 1} Openings</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Badge & Action */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      background: '#f0fdf4',
                      color: '#16a34a',
                      border: '1px solid #dcfce7',
                      whiteSpace: 'nowrap',
                    }}>
                      {j.opportunityType || 'Full-time'}
                    </span>

                    <button
                      onClick={() => onNavigate && onNavigate('job-feed')}
                      className="btn btn-primary"
                      style={{ padding: '7px 16px', fontSize: '0.825rem' }}
                    >
                      <span>View & Apply</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;
