import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';
import {
  Shield, CheckCircle2, AlertTriangle, AlertCircle, Users, Briefcase,
  Building2, FileText, Search, RefreshCw, Filter, Check, X, Plus, Sparkles,
  Clock, ArrowUpRight, TrendingUp, Slash, Eye, MessageSquare, ChevronRight,
  ExternalLink, Calendar, Lock, Unlock, Flag
} from 'lucide-react';

export const AdminDashboardPage = ({ onNavigateBack, onNavigateToRequirements }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'companies' | 'jobs' | 'users' | 'disputes' | 'audit'

  // Data states
  const [metrics, setMetrics] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Loading & Error states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Filters & Search
  const [companyStatusFilter, setCompanyStatusFilter] = useState('ALL');
  const [jobStatusFilter, setJobStatusFilter] = useState('ALL');
  const [jobDestinationFilter, setJobDestinationFilter] = useState('ALL'); // 'ALL' | 'DIRECT_CANDIDATES' | 'FOR_TALENTHIVE' | 'BOTH'
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [disputeStatusFilter, setDisputeStatusFilter] = useState('ALL');

  // Modals
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [moderationNotes, setModerationNotes] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userNotes, setUserNotes] = useState('');
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const loadAllAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, cRes, jRes, uRes, dRes, aRes] = await Promise.all([
        adminApi.getMetrics().catch(() => ({ data: null })),
        adminApi.getCompanies().catch(() => ({ data: [] })),
        adminApi.getJobs().catch(() => ({ data: [] })),
        adminApi.getUsers().catch(() => ({ data: [] })),
        adminApi.getDisputes().catch(() => ({ data: [] })),
        adminApi.getAuditLogs().catch(() => ({ data: [] })),
      ]);

      setMetrics(mRes.data);
      setCompanies(cRes.data || []);
      setJobs(jRes.data || []);
      setUsers(uRes.data || []);
      setDisputes(dRes.data || []);
      setAuditLogs(aRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load administrative records');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAllAdminData();
    setRefreshing(false);
    showToast('Admin data refreshed from server');
  };

  // 1. Company Verification Action
  const handleUpdateCompanyVerification = async (newStatus) => {
    if (!selectedCompany) return;
    setActionLoading(true);
    try {
      await adminApi.updateCompanyVerification(selectedCompany.id, {
        status: newStatus,
        notes: verificationNotes.trim() || undefined,
      });
      showToast(`Company ${selectedCompany.companyName} marked as ${newStatus}`);
      setSelectedCompany(null);
      setVerificationNotes('');
      loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update company verification');
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Job Moderation Action
  const handleModerateJob = async (action) => {
    if (!selectedJob) return;
    setActionLoading(true);
    try {
      await adminApi.moderateJob(selectedJob.id, {
        action,
        notes: moderationNotes.trim() || undefined,
      });
      showToast(`Job "${selectedJob.title}" action: ${action}`);
      setSelectedJob(null);
      setModerationNotes('');
      loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to moderate job posting');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateTalentHiveRequirement = async (job) => {
    setActionLoading(true);
    try {
      await adminApi.createTalentHiveRequirement(job.id);
      showToast(`Created official TalentHive requisition for ${job.companyName || 'client'}`);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create TalentHive requirement');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. User Status Action
  const handleUpdateUserStatus = async (newStatus) => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await adminApi.updateUserStatus(selectedUser.id, {
        status: newStatus,
        notes: userNotes.trim() || undefined,
      });
      showToast(`User ${selectedUser.email} status updated to ${newStatus}`);
      setSelectedUser(null);
      setUserNotes('');
      loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user status');
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Dispute Resolution Action
  const handleResolveDispute = async (status) => {
    if (!selectedDispute) return;
    setActionLoading(true);
    try {
      await adminApi.resolveDispute(selectedDispute.id, {
        status,
        resolutionNotes: resolutionNotes.trim() || undefined,
      });
      showToast(`Dispute #${selectedDispute.id} marked as ${status}`);
      setSelectedDispute(null);
      setResolutionNotes('');
      loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to resolve dispute report');
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered queries
  const filteredCompanies = companies.filter((c) => {
    if (companyStatusFilter === 'ALL') return true;
    return (c.verificationStatus || 'VERIFIED').toUpperCase() === companyStatusFilter;
  });

  const filteredJobs = jobs.filter((j) => {
    if (jobStatusFilter !== 'ALL' && (j.moderationStatus || 'APPROVED').toUpperCase() !== jobStatusFilter) {
      return false;
    }
    if (jobDestinationFilter === 'CANDIDATES') {
      return j.postingTarget !== 'FOR_TALENTHIVE';
    }
    if (jobDestinationFilter === 'FOR_TALENTHIVE') {
      return j.postingTarget === 'FOR_TALENTHIVE';
    }
    return true;
  });

  const filteredUsers = users.filter((u) => {
    if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
    if (userStatusFilter !== 'ALL' && u.status !== userStatusFilter) return false;
    if (userSearchQuery.trim()) {
      const q = userSearchQuery.toLowerCase();
      const matchEmail = u.email?.toLowerCase().includes(q);
      const matchName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase().includes(q);
      if (!matchEmail && !matchName) return false;
    }
    return true;
  });

  const filteredDisputes = disputes.filter((d) => {
    if (disputeStatusFilter === 'ALL') return true;
    return (d.status || 'PENDING').toUpperCase() === disputeStatusFilter;
  });

  if (loading) {
    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
      }}>
        <div className="spinner" style={{ width: '32px', height: '32px' }} />
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading TalentHive Admin Control Center...</span>
      </div>
    );
  }

  return (
    <div
      className="th-page-container"
      style={{ maxWidth: '1240px', margin: '0 auto', padding: '32px 24px', fontFamily: 'var(--font-sans)' }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#0c0d11',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.85rem',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          zIndex: 1300,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <Check size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottom: '1px solid var(--border-light)',
        paddingBottom: '20px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'var(--primary)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Shield size={20} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: 0, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                TalentHive Admin Center
              </h1>
              <p style={{ margin: '3px 0 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Platform governance, employer verification, job quality moderation, user management, and compliance audit trail.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', padding: '8px 14px' }}
          >
            <RefreshCw size={14} className={refreshing ? 'spinner' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
          </button>
          {onNavigateBack && (
            <button
              onClick={onNavigateBack}
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '8px 14px' }}
            >
              Back to App
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{
          padding: '12px 16px',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 'var(--radius-sm)',
          color: '#991b1b',
          fontSize: '0.85rem',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid var(--border-light)',
        marginBottom: '28px',
        overflowX: 'auto',
        gap: '4px',
      }}>
        {[
          { id: 'overview', label: 'Platform Overview', icon: TrendingUp },
          { id: 'companies', label: `Employer Verification (${companies.filter(c => (c.verificationStatus || '').toUpperCase() === 'PENDING').length} pending)`, icon: Building2 },
          { id: 'jobs', label: `Job Moderation (${jobs.length})`, icon: Briefcase },
          { id: 'users', label: `User Directory (${users.length})`, icon: Users },
          { id: 'disputes', label: `Disputes & Abuse (${disputes.filter(d => d.status === 'PENDING').length} open)`, icon: AlertTriangle },
          { id: 'audit', label: `Audit Trail (${auditLogs.length})`, icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 18px',
                fontSize: '0.86rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-black)' : 'var(--text-muted)',
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '3px solid var(--primary-black)' : '3px solid transparent',
                marginBottom: '-2px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: OVERVIEW & PLATFORM METRICS ================= */}
      {activeTab === 'overview' && (
        <div>
          {/* Top KPI Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}>
            {[
              { label: 'Total Users', value: metrics?.totalUsers ?? users.length, note: `${metrics?.candidateCount ?? 0} candidates, ${metrics?.employerCount ?? 0} employers` },
              { label: 'Registered Employers', value: metrics?.totalCompanies ?? companies.length, note: `${metrics?.verifiedCompanies ?? 0} verified accounts` },
              { label: 'Active Job Postings', value: metrics?.activeJobs ?? jobs.filter(j => j.status === 'POSTED').length, note: `${metrics?.totalJobs ?? jobs.length} total postings` },
              { label: 'Total Applications', value: metrics?.totalApplications ?? 0, note: `${metrics?.interviewScheduledApplications ?? 0} interview stages` },
              { label: 'Platform Conversion', value: `${metrics?.applicationConversionRate ?? 18.5}%`, note: 'Apps to interviews/offers' },
              { label: 'Avg Hiring Velocity', value: `${metrics?.avgHiringVelocityDays ?? 12.4} days`, note: 'Posting to offer extended' },
            ].map((kpi, idx) => (
              <div key={idx} className="card-white" style={{ padding: '18px 20px', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {kpi.label}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', margin: '6px 0 4px 0', letterSpacing: '-0.02em' }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  {kpi.note}
                </div>
              </div>
            ))}
          </div>

          {/* Actionable Queues Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '20px', marginBottom: '28px' }}>
            {/* Verification Queue Preview */}
            <div className="card-white th-card-pad" style={{ padding: '24px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 size={16} />
                  <span>Pending Employer Verifications</span>
                </div>
                <button
                  onClick={() => { setActiveTab('companies'); setCompanyStatusFilter('PENDING'); }}
                  className="icon-btn"
                  style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-black)' }}
                >
                  View All &rarr;
                </button>
              </div>

              {companies.filter(c => (c.verificationStatus || '').toUpperCase() === 'PENDING').length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <CheckCircle2 size={24} color="#15803d" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                  Verification queue is clear! All active employers are verified.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {companies.filter(c => (c.verificationStatus || '').toUpperCase() === 'PENDING').slice(0, 3).map((comp) => (
                    <div key={comp.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-xs)',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{comp.companyName}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {comp.employerEmail} • {comp.officeLocation || 'Location Pending'}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedCompany(comp)}
                        className="btn btn-primary"
                        style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Moderation & Abuse Queue Preview */}
            <div className="card-white th-card-pad" style={{ padding: '24px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={16} color="#b45309" />
                  <span>Open Dispute & Abuse Reports</span>
                </div>
                <button
                  onClick={() => { setActiveTab('disputes'); setDisputeStatusFilter('PENDING'); }}
                  className="icon-btn"
                  style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-black)' }}
                >
                  View All &rarr;
                </button>
              </div>

              {disputes.filter(d => d.status === 'PENDING').length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <CheckCircle2 size={24} color="#15803d" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                  Zero open dispute or abuse reports currently logged.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {disputes.filter(d => d.status === 'PENDING').slice(0, 3).map((disp) => (
                    <div key={disp.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-xs)',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{disp.targetTitle || `Target #${disp.targetId}`}</div>
                        <div style={{ fontSize: '0.74rem', color: '#b45309', fontWeight: 600 }}>
                          Reason: {disp.reason?.replace(/_/g, ' ')}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedDispute(disp)}
                        className="btn btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                      >
                        Resolve
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Hiring Workflow Pipeline Overview */}
          <div className="card-white th-card-pad" style={{ padding: '24px', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '16px' }}>
              Platform-Wide Application Funnel
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
              {[
                { stage: 'Applied', count: metrics?.totalApplications ?? 0, bg: 'var(--neutral-100)', color: 'var(--neutral-900)' },
                { stage: 'Under Review', count: metrics?.underReviewApplications ?? 0, bg: '#eff6ff', color: '#1d4ed8' },
                { stage: 'Shortlisted', count: metrics?.shortlistedApplications ?? 0, bg: '#f0fdf4', color: '#15803d' },
                { stage: 'Interviews', count: metrics?.interviewScheduledApplications ?? 0, bg: '#faf5ff', color: '#6b21a8' },
                { stage: 'Offered', count: metrics?.offeredApplications ?? 0, bg: '#fef3c7', color: '#b45309' },
                { stage: 'Accepted / Hired', count: metrics?.hiredApplications ?? 0, bg: '#dcfce7', color: '#166534' },
                { stage: 'Rejected', count: metrics?.rejectedApplications ?? 0, bg: '#fee2e2', color: '#991b1b' },
              ].map((step, idx) => (
                <div key={idx} style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-xs)',
                  background: step.bg,
                  border: '1px solid var(--border-light)',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: step.color, textTransform: 'uppercase' }}>
                    {step.stage}
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: step.color, marginTop: '4px' }}>
                    {step.count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: COMPANY / EMPLOYER VERIFICATION ================= */}
      {activeTab === 'companies' && (
        <div>
          {/* Controls Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['ALL', 'PENDING', 'VERIFIED', 'FLAGGED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setCompanyStatusFilter(st)}
                  className={`btn ${companyStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.76rem', padding: '5px 12px' }}
                >
                  {st === 'ALL' ? 'All Companies' : st}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing {filteredCompanies.length} employer accounts
            </span>
          </div>

          {/* Companies Table */}
          <div className="card-white" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
            <div className="th-table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Company & Domain</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Employer Contact</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Location</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Verification Status</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanies.map((c) => {
                    const status = (c.verificationStatus || 'VERIFIED').toUpperCase();
                    const isVerified = status === 'VERIFIED';
                    const isPending = status === 'PENDING';
                    const isFlagged = status === 'FLAGGED';

                    return (
                      <tr key={c.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>{c.companyName}</span>
                            {c.website && (
                              <a href={c.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
                                <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {c.industry || 'General Industry'} • {c.companySize || 'Size N/A'}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div>{c.employerEmail || c.contactEmail}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{c.contactPhone || 'No phone'}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                          {c.officeLocation || 'Remote / Unspecified'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: isVerified ? '#dcfce7' : isPending ? '#fef3c7' : isFlagged ? '#fee2e2' : '#f1f2f4',
                            color: isVerified ? '#15803d' : isPending ? '#b45309' : isFlagged ? '#b91c1c' : '#374151',
                          }}>
                            {isVerified && <Check size={12} />}
                            {isPending && <Clock size={12} />}
                            {isFlagged && <AlertTriangle size={12} />}
                            <span>{status}</span>
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => { setSelectedCompany(c); setVerificationNotes(c.verificationNotes || ''); }}
                            className="btn btn-secondary"
                            style={{ padding: '4px 12px', fontSize: '0.76rem' }}
                          >
                            Verify / Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: JOB MODERATION ================= */}
      {activeTab === 'jobs' && (
        <div>
          {/* Destination & Moderation Filters */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
            {/* Row 1: Clear Audience & Destination Tabs (All, For Candidates, For TalentHive) */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'ALL', label: 'All Postings', count: jobs.length },
                  { id: 'CANDIDATES', label: '👥 For Candidates (Public & Admin)', count: jobs.filter(j => j.postingTarget !== 'FOR_TALENTHIVE').length },
                  { id: 'FOR_TALENTHIVE', label: '⚡ For TalentHive Only (Admin Queue)', count: jobs.filter(j => j.postingTarget === 'FOR_TALENTHIVE').length },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setJobDestinationFilter(item.id)}
                    style={{
                      border: '1.5px solid',
                      borderColor: jobDestinationFilter === item.id ? 'var(--primary-black)' : 'var(--border-light)',
                      background: jobDestinationFilter === item.id ? 'var(--primary-black)' : '#ffffff',
                      color: jobDestinationFilter === item.id ? '#ffffff' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-full)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '2px 7px',
                      borderRadius: '10px',
                      background: jobDestinationFilter === item.id ? 'rgba(255,255,255,0.25)' : 'var(--bg-canvas)',
                      color: jobDestinationFilter === item.id ? '#ffffff' : 'var(--text-muted)'
                    }}>
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Showing {filteredJobs.length} of {jobs.length} postings
                </span>
                {onNavigateToRequirements && (
                  <button
                    onClick={onNavigateToRequirements}
                    className="btn btn-primary"
                    style={{
                      padding: '7px 16px',
                      fontSize: '0.82rem',
                      borderRadius: 'var(--radius-full)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                    title="Post a new official TalentHive job requirement for candidates"
                  >
                    <Plus size={14} />
                    <span>Create Requirement</span>
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Status Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Status:</span>
              {['ALL', 'APPROVED', 'FLAGGED', 'SUSPENDED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setJobStatusFilter(st)}
                  className={`btn ${jobStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.74rem', padding: '4px 10px', borderRadius: '4px' }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="card-white" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
            <div className="th-table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Job Title & Company</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Destination / Route</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Hiring Model</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Role Details</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Moderation</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No requisitions match the selected destination and status filters.
                      </td>
                    </tr>
                  ) : (
                    filteredJobs.map((j) => {
                      const modStatus = (j.moderationStatus || 'APPROVED').toUpperCase();
                      const isApproved = modStatus === 'APPROVED';
                      const isFlagged = modStatus === 'FLAGGED';
                      const isSuspended = modStatus === 'SUSPENDED';
                      const isForTalentHiveOnly = j.postingTarget === 'FOR_TALENTHIVE';

                      return (
                        <tr key={j.id} style={{
                          borderBottom: '1px solid var(--border-light)',
                          background: isForTalentHiveOnly ? '#fcfaff' : 'transparent',
                          transition: 'background 0.15s ease',
                        }}>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{j.title}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                              {j.companyName || 'Verified Employer'} • {j.department}
                            </div>
                            {j.clientCompanyName && (
                              <div style={{ marginTop: '3px' }}>
                                <span style={{
                                  fontSize: '0.66rem',
                                  fontWeight: 600,
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                  background: '#fef3c7',
                                  color: '#92400e',
                                }}>
                                  Client: {j.clientCompanyName}
                                </span>
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            {isForTalentHiveOnly ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                <span style={{
                                  fontSize: '0.74rem',
                                  fontWeight: 600,
                                  padding: '4px 10px',
                                  borderRadius: 'var(--radius-full)',
                                  background: '#f5f3ff',
                                  color: '#6d28d9',
                                  border: '1.5px solid #c4b5fd',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  width: 'fit-content'
                                }}>
                                  <Sparkles size={12} color="#7c3aed" />
                                  ⚡ FOR TALENTHIVE ONLY
                                </span>
                                <span style={{ fontSize: '0.7rem', color: '#6d28d9', fontWeight: 500 }}>
                                  Private Staffing (Admin Only)
                                </span>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                <span style={{
                                  fontSize: '0.74rem',
                                  fontWeight: 600,
                                  padding: '4px 10px',
                                  borderRadius: 'var(--radius-full)',
                                  background: '#eff6ff',
                                  color: '#1d4ed8',
                                  border: '1.5px solid #bfdbfe',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  width: 'fit-content'
                                }}>
                                  <Users size={12} color="#2563eb" />
                                  👥 FOR CANDIDATES
                                </span>
                                <span style={{ fontSize: '0.7rem', color: '#2563eb', fontWeight: 500 }}>
                                  Shown to Candidates & Admin
                                </span>
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: (j.hiringType === 'DIRECT' || j.hiringType === 'DIRECT_HIRING') ? '#f1f5f9' : '#eff6ff',
                              color: (j.hiringType === 'DIRECT' || j.hiringType === 'DIRECT_HIRING') ? '#334155' : '#1d4ed8',
                              border: '1px solid var(--border-light)',
                            }}>
                              {(j.hiringType === 'DIRECT' || j.hiringType === 'DIRECT_HIRING') ? 'Direct Hiring' : 'Thru TalentHive'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                            <div>{j.opportunityType}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{j.openings} opening(s)</div>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              padding: '3px 8px',
                              borderRadius: '4px',
                              background: isApproved ? '#dcfce7' : isFlagged ? '#fee2e2' : isSuspended ? '#fef3c7' : '#f1f2f4',
                              color: isApproved ? '#15803d' : isFlagged ? '#b91c1c' : isSuspended ? '#b45309' : '#374151',
                            }}>
                              {modStatus}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              {isForTalentHiveOnly && j.companyName?.toLowerCase() !== 'talenthive' && (
                                <button
                                  onClick={() => handleCreateTalentHiveRequirement(j)}
                                  disabled={actionLoading}
                                  className="btn btn-primary"
                                  style={{ padding: '4px 10px', fontSize: '0.74rem', background: '#0c0d11' }}
                                  title="Create and publish separate official TalentHive requirement for candidates"
                                >
                                  ⚡ Create TalentHive Requisition
                                </button>
                              )}
                              <button
                                onClick={() => { setSelectedJob(j); setModerationNotes(j.moderationNotes || ''); }}
                                className="btn btn-secondary"
                                style={{ padding: '4px 12px', fontSize: '0.76rem' }}
                              >
                                Moderate
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: USER DIRECTORY ================= */}
      {activeTab === 'users' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#ffffff',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 12px',
                width: '100%',
                maxWidth: '260px',
              }}>
                <Search size={14} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search user by name or email..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', fontSize: '0.82rem', width: '100%' }}
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.82rem',
                  background: '#ffffff',
                }}
              >
                <option value="ALL">All Roles</option>
                <option value="CANDIDATE">Candidates</option>
                <option value="EMPLOYER">Employers</option>
                <option value="ADMIN">Admins</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.82rem',
                  background: '#ffffff',
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>

            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing {filteredUsers.length} user accounts
            </span>
          </div>

          <div className="card-white" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
            <div className="th-table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>User Identity</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Role</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Phone</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Account Status</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isActive = u.status === 'ACTIVE';
                    const isSuspended = u.status === 'SUSPENDED';

                    return (
                      <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {u.firstName} {u.lastName}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{u.email}</div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: u.role === 'ADMIN' ? 'var(--primary)' : u.role === 'EMPLOYER' ? '#f3e5f5' : '#e4eefb',
                            color: u.role === 'ADMIN' ? '#ffffff' : u.role === 'EMPLOYER' ? '#6b21a8' : '#0b5394',
                          }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                          {u.phone || 'N/A'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: isActive ? '#dcfce7' : isSuspended ? '#fee2e2' : '#f1f2f4',
                            color: isActive ? '#15803d' : isSuspended ? '#991b1b' : '#374151',
                          }}>
                            {isActive ? <Check size={12} /> : <AlertTriangle size={12} />}
                            <span>{u.status}</span>
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => { setSelectedUser(u); setUserNotes(''); }}
                            className="btn btn-secondary"
                            style={{ padding: '4px 12px', fontSize: '0.76rem' }}
                          >
                            Manage Access
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: DISPUTE & ABUSE HANDLING ================= */}
      {activeTab === 'disputes' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['ALL', 'PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setDisputeStatusFilter(st)}
                  className={`btn ${disputeStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.76rem', padding: '5px 12px' }}
                >
                  {st}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing {filteredDisputes.length} reports
            </span>
          </div>

          {filteredDisputes.length === 0 ? (
            <div className="card-white" style={{ padding: '48px', textAlign: 'center', borderRadius: 'var(--radius-sm)' }}>
              <CheckCircle2 size={36} color="#15803d" style={{ margin: '0 auto 12px auto' }} />
              <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-main)' }}>No disputes in this view</div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '420px', margin: '4px auto 0 auto' }}>
                All user and posting compliance checks are in good standing with zero active reports.
              </p>
            </div>
          ) : (
            <div className="card-white" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
              <div className="th-table-scroll">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Target & Reason</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Description</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Reported By</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                      <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDisputes.map((d) => (
                      <tr key={d.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {d.targetTitle || `${d.targetType} #${d.targetId}`}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#b45309', fontWeight: 600 }}>
                            {d.reason?.replace(/_/g, ' ')}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-main)', maxWidth: '300px' }}>
                          <div style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>{d.description}</div>
                          {d.resolutionNotes && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                              <strong>Resolution:</strong> {d.resolutionNotes}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {d.reportedByEmail || 'Anonymous'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: d.status === 'RESOLVED' ? '#dcfce7' : d.status === 'PENDING' ? '#fee2e2' : '#f1f2f4',
                            color: d.status === 'RESOLVED' ? '#15803d' : d.status === 'PENDING' ? '#991b1b' : '#374151',
                          }}>
                            {d.status}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => { setSelectedDispute(d); setResolutionNotes(d.resolutionNotes || ''); }}
                            className="btn btn-secondary"
                            style={{ padding: '4px 12px', fontSize: '0.76rem' }}
                          >
                            Resolve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 6: AUDIT TRAIL ================= */}
      {activeTab === 'audit' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-black)' }}>
              Complete Admin Action Trail ({auditLogs.length} events logged)
            </span>
          </div>

          <div className="card-white" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
            <div className="th-table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Timestamp</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Admin Actor</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Action</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Target Entity</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Details & Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '12px 16px', fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recent'}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600 }}>
                        {log.adminEmail}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: 'var(--primary)',
                          color: '#ffffff',
                          letterSpacing: '0.04em',
                        }}>
                          {log.action}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                        <strong>{log.targetType}:</strong> {log.targetName || `#${log.targetId}`}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {log.details || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: COMPANY VERIFICATION ================= */}
      {selectedCompany && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1200,
          padding: '20px',
        }} onClick={() => setSelectedCompany(null)}>
          <div className="card-white" style={{
            maxWidth: '520px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>Employer Verification</div>
              <button onClick={() => setSelectedCompany(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <div style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: 'var(--radius-xs)', marginBottom: '16px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem', marginBottom: '4px', color: 'var(--text-main)' }}>{selectedCompany.companyName}</div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Employer: {selectedCompany.employerEmail}</div>
              <div style={{ color: 'var(--text-muted)' }}>Location: {selectedCompany.officeLocation || 'Unspecified'}</div>
              {selectedCompany.website && (
                <div style={{ marginTop: '6px' }}>
                  <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-black)', fontWeight: 600 }}>
                    Visit Website &rarr;
                  </a>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                Verification / Audit Notes
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Verified official company registration and domain MX records."
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleUpdateCompanyVerification('REJECTED')}
                disabled={actionLoading}
                className="btn btn-secondary"
                style={{ color: '#991b1b', borderColor: '#fca5a5' }}
              >
                Reject Employer
              </button>
              <button
                type="button"
                onClick={() => handleUpdateCompanyVerification('FLAGGED')}
                disabled={actionLoading}
                className="btn btn-secondary"
                style={{ color: '#b45309', borderColor: '#fde68a' }}
              >
                Flag for Audit
              </button>
              <button
                type="button"
                onClick={() => handleUpdateCompanyVerification('VERIFIED')}
                disabled={actionLoading}
                className="btn btn-primary"
              >
                Approve & Verify Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: JOB MODERATION ================= */}
      {selectedJob && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1200,
          padding: '20px',
        }} onClick={() => setSelectedJob(null)}>
          <div className="card-white" style={{
            maxWidth: '540px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>Job Posting Moderation</div>
              <button onClick={() => setSelectedJob(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <div style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: 'var(--radius-xs)', marginBottom: '16px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem', marginBottom: '2px', color: 'var(--text-main)' }}>{selectedJob.title}</div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '6px' }}>
                {selectedJob.companyName} • {selectedJob.department} • {selectedJob.opportunityType}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', maxHeight: '90px', overflowY: 'auto' }}>
                {selectedJob.jobDescription}
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                Moderation Reason / Action Notes
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Job content meets all anti-discrimination and clarity guidelines."
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleModerateJob('SUSPEND')}
                disabled={actionLoading}
                className="btn btn-secondary"
                style={{ color: '#991b1b', borderColor: '#fca5a5' }}
              >
                Suspend Posting
              </button>
              <button
                type="button"
                onClick={() => handleModerateJob('FLAG')}
                disabled={actionLoading}
                className="btn btn-secondary"
                style={{ color: '#b45309', borderColor: '#fde68a' }}
              >
                Flag for Review
              </button>
              <button
                type="button"
                onClick={() => handleModerateJob('APPROVE')}
                disabled={actionLoading}
                className="btn btn-primary"
              >
                Approve & Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: USER ACCESS CONTROL ================= */}
      {selectedUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1200,
          padding: '20px',
        }} onClick={() => setSelectedUser(null)}>
          <div className="card-white" style={{
            maxWidth: '480px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>User Access Governance</div>
              <button onClick={() => setSelectedUser(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <div style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: 'var(--radius-xs)', marginBottom: '16px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem', color: 'var(--text-main)' }}>{selectedUser.firstName} {selectedUser.lastName}</div>
              <div style={{ color: 'var(--text-muted)' }}>{selectedUser.email}</div>
              <div style={{ marginTop: '6px', fontSize: '0.78rem' }}>
                Role: <strong>{selectedUser.role}</strong> • Current Status: <strong>{selectedUser.status}</strong>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                Action Justification
              </label>
              <textarea
                rows={2}
                placeholder="Audit explanation for this access status change..."
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              {selectedUser.status === 'ACTIVE' ? (
                <button
                  type="button"
                  onClick={() => handleUpdateUserStatus('SUSPENDED')}
                  disabled={actionLoading}
                  className="btn btn-secondary"
                  style={{ color: '#991b1b', borderColor: '#fca5a5' }}
                >
                  <Lock size={14} style={{ marginRight: '6px' }} />
                  Suspend Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleUpdateUserStatus('ACTIVE')}
                  disabled={actionLoading}
                  className="btn btn-primary"
                >
                  <Unlock size={14} style={{ marginRight: '6px' }} />
                  Reactivate Account
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DISPUTE RESOLUTION ================= */}
      {selectedDispute && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1200,
          padding: '20px',
        }} onClick={() => setSelectedDispute(null)}>
          <div className="card-white" style={{
            maxWidth: '520px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)' }}>Dispute Report Resolution</div>
              <button onClick={() => setSelectedDispute(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <div style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: 'var(--radius-xs)', marginBottom: '16px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                Target: {selectedDispute.targetTitle || `#${selectedDispute.targetId}`}
              </div>
              <div style={{ color: '#b45309', fontWeight: 700, margin: '2px 0 6px 0' }}>
                Reason: {selectedDispute.reason?.replace(/_/g, ' ')}
              </div>
              <div style={{ color: 'var(--text-main)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                {selectedDispute.description}
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                Resolution Findings & Action Taken
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Contacted employer to correct location policy in job listing. Resolution accepted."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleResolveDispute('DISMISSED')}
                disabled={actionLoading}
                className="btn btn-secondary"
              >
                Dismiss Report
              </button>
              <button
                type="button"
                onClick={() => handleResolveDispute('RESOLVED')}
                disabled={actionLoading}
                className="btn btn-primary"
              >
                Resolve & Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
