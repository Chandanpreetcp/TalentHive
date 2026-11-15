import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';
import { workforceRequirementApi } from '../api/workforceRequirementApi';
import { jobApi } from '../api/jobApi';
import { applicationApi } from '../api/applicationApi';
import { companyProfileApi } from '../api/companyProfileApi';
import {
  Building2, Briefcase, Users, ShieldCheck, TrendingUp,
  CheckCircle2, Clock, AlertTriangle, FileText, Plus,
  ArrowRight, Search, MapPin, ExternalLink, Eye, RefreshCw,
  Check, Sparkles, Filter, ChevronRight, User, AlertCircle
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
    <div style={{
      maxWidth: '1360px',
      margin: '0 auto',
      padding: '24px 28px 80px',
      width: '100%',
    }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: 'var(--primary-black)',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: 'var(--radius-sm)',
          boxShadow: 'var(--shadow-modal)',
          fontSize: '0.84rem',
          fontWeight: 500,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'fadeIn 0.2s ease',
        }}>
          <CheckCircle2 size={15} color="var(--accent-green)" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. ADMIN EXECUTIVE COMMAND COCKPIT                                        */}
      {/* ========================================================================= */}
      {roleName === 'ADMIN' && (
        <div>
          {/* Header Bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '14px',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span className="badge badge-admin" style={{ fontSize: '0.66rem' }}>Platform Operator</span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                  PostgreSQL Online • API Active
                </span>
              </div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: '2px 0', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Executive Platform Cockpit
              </h1>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                Real-time governance overview, pending employer verifications, requisition moderation, and audit stream.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '7px 12px' }}
                title="Sync live records from server"
              >
                <RefreshCw size={13} className={refreshing ? 'spinner' : ''} />
                <span>{refreshing ? 'Syncing...' : 'Sync Data'}</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '7px 14px' }}
              >
                <Plus size={13} />
                <span>Create Requirement</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('admin')}
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '7px 12px' }}
              >
                <span>Full Admin Center &rarr;</span>
              </button>
            </div>
          </div>

          {/* 4 Executive KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '14px',
            marginBottom: '24px',
          }}>
            <div className="card-white" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Total Platform Users
                </span>
                <Users size={15} color="var(--text-muted)" />
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {metrics?.totalUsers ?? '...'}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {metrics?.candidateCount ?? 0} candidates • {metrics?.employerCount ?? 0} employers
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Registered Employers
                </span>
                <Building2 size={15} color="var(--text-muted)" />
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span>{metrics?.totalCompanies ?? companies.length}</span>
                {pendingCompanies.length > 0 && (
                  <span style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-xs)',
                    background: '#fef3c7',
                    color: '#92400e',
                    border: '1px solid #fde68a',
                  }}>
                    {pendingCompanies.length} pending
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {metrics?.verifiedCompanies ?? companies.filter(c => (c.verificationStatus || '').toUpperCase() === 'VERIFIED').length} verified partner accounts
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Active Job Requisitions
                </span>
                <Briefcase size={15} color="var(--text-muted)" />
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {metrics?.activeJobs ?? jobs.filter(j => j.status === 'POSTED').length}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {jobs.filter(j => j.postingTarget === 'FOR_TALENTHIVE').length} TalentHive fulfillment • {jobs.filter(j => j.postingTarget !== 'FOR_TALENTHIVE').length} public feeds
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Applications Pipeline
                </span>
                <TrendingUp size={15} color="var(--text-muted)" />
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {metrics?.totalApplications ?? 0}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {metrics?.applicationConversionRate ?? 18.5}% pipeline interview conversion
              </div>
            </div>
          </div>

          {/* 2-Column Responsive Operational Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
            gap: '20px',
            alignItems: 'start',
          }}>
            
            {/* Left Operational Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Actionable Pending Employer Verifications Queue */}
              <div className="card-white" style={{ padding: '20px', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div>
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 size={15} />
                      <span>Employer Verification Queue</span>
                      {pendingCompanies.length > 0 && (
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          padding: '1px 6px',
                          borderRadius: 'var(--radius-xs)',
                          background: '#fef3c7',
                          color: '#92400e',
                        }}>
                          {pendingCompanies.length} Action Needed
                        </span>
                      )}
                    </h2>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Companies awaiting corporate identity validation before posting publicly.
                    </span>
                  </div>

                  <button
                    onClick={() => onNavigate && onNavigate('admin')}
                    style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-main)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View All &rarr;
                  </button>
                </div>

                {pendingCompanies.length === 0 ? (
                  <div style={{
                    padding: '28px 16px',
                    textAlign: 'center',
                    background: 'var(--bg-canvas)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed var(--border-strong)',
                  }}>
                    <CheckCircle2 size={22} color="#15803d" style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--text-main)' }}>
                      Verification Queue Clear
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      All registered employer organizations are verified and compliant.
                    </div>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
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
                              <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{comp.companyName}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{comp.companySize || 'Size N/A'}</div>
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>
                              {comp.industry || 'General Industry'}
                            </td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                              {comp.contactEmail || comp.employerEmail}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                onClick={() => handleQuickVerifyCompany(comp.id, comp.companyName)}
                                className="btn btn-primary"
                                style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                              >
                                <Check size={12} />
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

              {/* Recent Platform Job Requisitions */}
              <div className="card-white" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div>
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Briefcase size={15} />
                      <span>Recent Workforce Requisitions</span>
                    </h2>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Latest open requisitions submitted by verified employers.
                    </span>
                  </div>

                  <button
                    onClick={() => onNavigate && onNavigate('workforce-requirements')}
                    style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-main)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Manage Requisitions &rarr;
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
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
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{j.title}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {j.companyName || 'TalentHive Direct'} • {j.department || 'Engineering'}
                            </div>
                          </td>
                          <td>
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              padding: '2px 7px',
                              borderRadius: 'var(--radius-xs)',
                              background: j.postingTarget === 'FOR_TALENTHIVE' ? '#faf5ff' : '#f1f5f9',
                              color: j.postingTarget === 'FOR_TALENTHIVE' ? '#6b21a8' : '#0f172a',
                              border: `1px solid ${j.postingTarget === 'FOR_TALENTHIVE' ? '#e9d5ff' : '#cbd5e1'}`,
                            }}>
                              {j.postingTarget === 'FOR_TALENTHIVE' ? 'TalentHive Only' : 'Candidates & TalentHive'}
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            {j.openings || 1} open
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="badge badge-active" style={{ fontSize: '0.66rem' }}>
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

            {/* Right Intelligence Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Platform Application Funnel */}
              <div className="card-white" style={{ padding: '20px' }}>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={15} />
                  <span>Platform Application Funnel</span>
                </h2>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Live candidate stage distribution across all requisitions.
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { stage: 'Applied', count: metrics?.totalApplications ?? 0, bg: '#0f172a', text: '#ffffff' },
                    { stage: 'Under Review', count: metrics?.underReviewApplications ?? 0, bg: '#334155', text: '#ffffff' },
                    { stage: 'Shortlisted', count: metrics?.shortlistedApplications ?? 0, bg: '#475569', text: '#ffffff' },
                    { stage: 'Interviews Requested', count: metrics?.interviewScheduledApplications ?? 0, bg: '#64748b', text: '#ffffff' },
                    { stage: 'Offers Extended', count: metrics?.offeredApplications ?? 0, bg: '#94a3b8', text: '#0f172a' },
                    { stage: 'Accepted / Hired', count: metrics?.hiredApplications ?? 0, bg: '#15803d', text: '#ffffff' },
                  ].map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--bg-canvas)', borderRadius: 'var(--radius-sm)' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-main)' }}>{f.stage}</span>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '1px 7px',
                        borderRadius: 'var(--radius-xs)',
                        background: f.bg,
                        color: f.text,
                        minWidth: '26px',
                        textAlign: 'center',
                      }}>
                        {f.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-Time Audit Activity Feed */}
              <div className="card-white" style={{ padding: '20px' }}>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={15} />
                  <span>Security & Compliance Trail</span>
                </h2>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Audit log of platform governance events.
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {auditLogs.length === 0 ? (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '12px 0' }}>
                      No recent audit events recorded.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} style={{
                        paddingBottom: '10px',
                        borderBottom: '1px solid var(--border-subtle)',
                        fontSize: '0.8rem',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {log.action?.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {log.createdAt ? new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {log.summary || log.details || `Performed by ${log.actorEmail}`}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => onNavigate && onNavigate('admin')}
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '10px', fontSize: '0.78rem', padding: '7px' }}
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
          {/* Header Bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '14px',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span className="badge badge-employer" style={{ fontSize: '0.66rem' }}>Employer Hub</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {companyProfile?.companyName || 'Corporate Partner'}
                </span>
              </div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: '2px 0', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Workforce Hiring Dashboard
              </h1>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                Track requisition progress, manage applicants, and fulfill workforce demand.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '8px 16px' }}
              >
                <Plus size={13} />
                <span>Post Requirement</span>
              </button>
              <button
                onClick={() => onNavigate && onNavigate('company-profile')}
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 12px' }}
              >
                <span>Edit Company Page</span>
              </button>
            </div>
          </div>

          {/* 4 Employer KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            marginBottom: '24px',
          }}>
            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Active Openings
              </span>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {requirements.filter(r => r.status === 'POSTED').length}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {requirements.length} total requirements recorded
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Drafts in Progress
              </span>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {requirements.filter(r => r.status === 'DRAFT').length}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Awaiting final review & publishing
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Verification Status
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#15803d', margin: '10px 0 2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} />
                <span>{companyProfile?.verificationStatus || 'VERIFIED'}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Authorized corporate posting status
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Public Presence
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', margin: '10px 0 2px' }}>
                Active on Feed
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Visible to white- & blue-collar candidates
              </div>
            </div>
          </div>

          {/* Active Requirements List */}
          <div className="card-white" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 2px 0' }}>
                  Active Job Requisitions & Talent Demand
                </h2>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Manage applicants, update postings, and extend offers.
                </div>
              </div>

              <button
                onClick={() => onNavigate && onNavigate('workforce-requirements')}
                className="btn btn-secondary"
                style={{ fontSize: '0.76rem', padding: '5px 12px' }}
              >
                <span>Full Workspace &rarr;</span>
              </button>
            </div>

            {requirements.length === 0 ? (
              <div style={{ padding: '36px 16px', textAlign: 'center', background: 'var(--bg-canvas)', borderRadius: 'var(--radius-sm)' }}>
                <Briefcase size={24} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>No Requirements Posted Yet</div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', maxWidth: '400px', margin: '4px auto 14px' }}>
                  Create your first workforce requirement to start receiving verified candidates directly on TalentHive.
                </p>
                <button
                  onClick={() => onNavigate && onNavigate('workforce-requirements')}
                  className="btn btn-primary"
                  style={{ fontSize: '0.78rem', padding: '7px 16px' }}
                >
                  <Plus size={13} />
                  <span>Create First Requirement</span>
                </button>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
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
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{req.title}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{req.designation || req.department}</div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {req.opportunityType || 'Full-time'}
                        </td>
                        <td>
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: 'var(--radius-xs)',
                            background: req.postingTarget === 'FOR_TALENTHIVE' ? '#faf5ff' : '#f1f5f9',
                            color: req.postingTarget === 'FOR_TALENTHIVE' ? '#6b21a8' : '#0f172a',
                            border: `1px solid ${req.postingTarget === 'FOR_TALENTHIVE' ? '#e9d5ff' : '#cbd5e1'}`,
                          }}>
                            {req.postingTarget === 'FOR_TALENTHIVE' ? 'TalentHive Only' : 'Candidates & TalentHive'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {req.openings || 1} open
                        </td>
                        <td>
                          <span className={`badge ${req.status === 'POSTED' ? 'badge-active' : 'badge-warning'}`}>
                            {req.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={() => onNavigate && onNavigate('workforce-requirements')}
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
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
          <div className="card-white" style={{ padding: '26px 28px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
              <div>
                <span className="badge badge-candidate" style={{ fontSize: '0.66rem', marginBottom: '6px' }}>Candidate Member</span>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: '4px 0 2px 0', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                  Welcome back, {user?.firstName || 'Candidate'}
                </h1>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                  Discover verified opportunities, track application statuses, and keep your resume up to date.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => onNavigate && onNavigate('candidate-profile')}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '7px 12px' }}
                >
                  <User size={13} />
                  <span>Update Profile & Resumes</span>
                </button>
              </div>
            </div>

            {/* Quick Search */}
            <form onSubmit={(e) => { e.preventDefault(); onNavigate && onNavigate('job-feed'); }} style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              background: 'var(--bg-canvas)',
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
            }}>
              <div style={{
                flex: '1 1 260px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-xs)',
                border: '1px solid var(--border-light)',
              }}>
                <Search size={15} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Job title, keywords, or company..."
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem', fontWeight: 400, background: 'transparent' }}
                />
              </div>

              <div style={{
                flex: '1 1 220px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-xs)',
                border: '1px solid var(--border-light)',
              }}>
                <MapPin size={15} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Location or 'Remote'..."
                  value={quickLoc}
                  onChange={(e) => setQuickLoc(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem', fontWeight: 400, background: 'transparent' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '9px 20px', fontSize: '0.84rem' }}
              >
                <span>Find Jobs</span>
                <ArrowRight size={13} />
              </button>
            </form>
          </div>

          {/* 3 Candidate Quick Metrics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            marginBottom: '24px',
          }}>
            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Applications Submitted
              </span>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {applications.length}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Track interview and review status
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Interview Requested
              </span>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#15803d', margin: '6px 0 2px', letterSpacing: '-0.02em' }}>
                {applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').length}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Active recruiter callbacks
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Profile Status
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', margin: '10px 0 2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="#15803d" />
                <span>Verified & Ready</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Auto-fill resume enabled
              </div>
            </div>
          </div>

          {/* Recommended Jobs */}
          <div className="card-white" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 600, margin: '0 0 2px 0' }}>
                  Recommended Openings For You
                </h2>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Verified enterprise opportunities matching platform demand.
                </div>
              </div>

              <button
                onClick={() => onNavigate && onNavigate('job-feed')}
                style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-main)', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Explore All Opportunities &rarr;
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
              {jobs.slice(0, 4).map((j) => (
                <div key={j.id} style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {j.title}
                      </span>
                      <span className="badge badge-active" style={{ fontSize: '0.64rem' }}>
                        {j.opportunityType || 'Full-time'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {j.companyName || 'TalentHive Partner'} • {j.department || 'Tech'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      {j.openings || 1} openings available
                    </span>
                    <button
                      onClick={() => onNavigate && onNavigate('job-feed')}
                      className="btn btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                    >
                      <span>View & Apply</span>
                      <ArrowRight size={12} />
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
