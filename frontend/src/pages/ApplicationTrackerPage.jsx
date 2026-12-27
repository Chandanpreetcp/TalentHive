import React, { useState, useEffect } from 'react';
import { applicationApi } from '../api/applicationApi';
import { savedJobApi } from '../api/savedJobApi';
import {
  Briefcase, Calendar, Clock, Video,
  CheckCircle2, AlertCircle, ArrowLeft, ExternalLink, X,
  FileText, Check, ChevronRight, MessageSquare, Search,
  Bookmark, BookmarkCheck, Edit3, Trash2, MapPin, Building2, Send, Download
} from 'lucide-react';

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All Applications' },
  { id: 'UNDER_REVIEW', label: 'Under Review' },
  { id: 'INTERVIEW_SCHEDULED', label: 'Interviews' },
  { id: 'OFFERED', label: 'Offers' },
  { id: 'WITHDRAWN', label: 'Archived' },
];

export const ApplicationTrackerPage = ({ onNavigateBack, onNavigateToJobFeed }) => {
  const [activeTab, setActiveTab] = useState('applications'); // 'applications' | 'saved'
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  // Saved Jobs Note Modal
  const [editingNoteJob, setEditingNoteJob] = useState(null);
  const [noteInput, setNoteInput] = useState('');

  // Quick Apply Modal for Saved Job
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applyCoverNote, setApplyCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  // Reschedule Modal
  const [rescheduleModalApp, setRescheduleModalApp] = useState(null);
  const [rescheduleNote, setRescheduleNote] = useState('');
  
  // Offer Response Modal (Decline)
  const [declineOfferApp, setDeclineOfferApp] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchApplications();
    fetchSavedJobs();
  }, [activeFilter]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await applicationApi.getMyApplications(activeFilter);
      const list = response?.data || [];
      setApplications(list);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load your applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      setLoadingSaved(true);
      const res = await savedJobApi.getSavedJobs();
      if (res && res.data) {
        setSavedJobs(res.data);
      }
    } catch (err) {
      console.warn('Could not load saved jobs:', err);
    } finally {
      setLoadingSaved(false);
    }
  };

  const handleRemoveSavedJob = async (jobId) => {
    try {
      await savedJobApi.removeSavedJob(jobId);
      setSavedJobs((prev) => prev.filter((s) => s.job?.id !== jobId));
      showToast('Job removed from saved bookmarks');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove saved job');
    }
  };

  const handleOpenEditNote = (savedItem) => {
    setEditingNoteJob(savedItem);
    setNoteInput(savedItem.notes || '');
  };

  const handleSaveNoteSubmit = async (e) => {
    e.preventDefault();
    if (!editingNoteJob) return;
    try {
      const jobId = editingNoteJob.job?.id;
      const res = await savedJobApi.updateNotes(jobId, noteInput.trim());
      setSavedJobs((prev) =>
        prev.map((s) => (s.job?.id === jobId ? { ...s, notes: noteInput.trim() } : s))
      );
      setEditingNoteJob(null);
      showToast('Personal note updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update note');
    }
  };

  const handleConfirmApplySaved = async () => {
    if (!applyModalJob) return;
    setApplying(true);
    try {
      await applicationApi.applyJob({
        jobId: applyModalJob.id,
        coverNote: applyCoverNote.trim() || null,
      });
      showToast(`Application successfully submitted!`);
      setApplyModalJob(null);
      setApplyCoverNote('');
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleConfirmInterview = async (appId) => {
    setActionLoading(true);
    try {
      await applicationApi.respondInterview(appId, 'CONFIRMED', 'Candidate confirmed the scheduled interview time.');
      showToast('Interview successfully confirmed! The employer has been notified.');
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to confirm interview');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenRescheduleModal = (app) => {
    setRescheduleModalApp(app);
    setRescheduleNote('');
  };

  const handleSubmitReschedule = async () => {
    if (!rescheduleModalApp) return;
    setActionLoading(true);
    try {
      await applicationApi.respondInterview(
        rescheduleModalApp.id,
        'RESCHEDULE_REQUESTED',
        rescheduleNote.trim() || 'Candidate requested an alternate interview time.'
      );
      showToast('Reschedule request sent to the hiring team.');
      setRescheduleModalApp(null);
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit reschedule request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptOffer = async (appId) => {
    if (!window.confirm('Are you sure you want to accept this official offer? Congratulations!')) {
      return;
    }
    setActionLoading(true);
    try {
      await applicationApi.respondToOffer(appId, { decision: 'ACCEPT' });
      showToast('Congratulations! You have accepted the offer.');
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to accept offer');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeclineOfferSubmit = async (e) => {
    e.preventDefault();
    if (!declineOfferApp) return;
    setActionLoading(true);
    try {
      await applicationApi.respondToOffer(declineOfferApp.id, {
        decision: 'DECLINE',
        reason: declineReason.trim() || 'Candidate declined the offer.',
      });
      showToast('Offer has been declined. The hiring team has been notified.');
      setDeclineOfferApp(null);
      setDeclineReason('');
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to decline offer');
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) {
      return;
    }
    setActionLoading(true);
    try {
      await applicationApi.withdrawApplication(appId);
      showToast('Application withdrawn.');
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to withdraw application');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter by search query
  const filteredApps = applications.filter((app) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      app.jobTitle?.toLowerCase().includes(q) ||
      app.companyName?.toLowerCase().includes(q) ||
      app.department?.toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPLIED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-canvas)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-light)',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}>
            <Clock size={12} />
            <span>Application Submitted</span>
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: '#eff6ff',
            color: '#1d4ed8',
            border: '1px solid #bfdbfe',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}>
            <FileText size={12} />
            <span>Under Review</span>
          </span>
        );
      case 'SHORTLISTED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: '#faf5ff',
            color: '#7e22ce',
            border: '1px solid #e9d5ff',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}>
            <MessageSquare size={12} />
            <span>Employer Shortlisted / Callback</span>
          </span>
        );
      case 'INTERVIEW_SCHEDULED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-black)',
            color: '#ffffff',
            border: '1px solid var(--primary-black)',
            fontSize: '0.75rem',
            fontWeight: 800,
          }}>
            <Video size={13} />
            <span>Interview Requested</span>
          </span>
        );
      case 'OFFERED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--accent-green-subtle)',
            color: 'var(--accent-green)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            fontSize: '0.75rem',
            fontWeight: 800,
          }}>
            <CheckCircle2 size={13} />
            <span>Offer Extended</span>
          </span>
        );
      case 'OFFER_ACCEPTED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            background: '#dcfce7',
            color: '#15803d',
            border: '1px solid #86efac',
            fontSize: '0.75rem',
            fontWeight: 800,
          }}>
            <CheckCircle2 size={13} />
            <span>Offer Accepted ✓</span>
          </span>
        );
      case 'OFFER_DECLINED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-canvas)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-light)',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}>
            <X size={13} />
            <span>Offer Declined</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-canvas)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-light)',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}>
            <span>Not Selected</span>
          </span>
        );
      case 'WITHDRAWN':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-canvas)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-light)',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}>
            <span>Withdrawn</span>
          </span>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div
      className="th-page-container"
      style={{
        maxWidth: '1040px',
        margin: '0 auto',
        padding: '36px 20px 80px',
        width: '100%',
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '28px',
          right: '28px',
          background: 'var(--primary-black)',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-modal)',
          fontSize: '0.88rem',
          fontWeight: 600,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <Check size={16} color="var(--accent-green)" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <button
          onClick={onNavigateBack}
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={16} />
          <span>Dashboard</span>
        </button>

        {onNavigateToJobFeed && (
          <button
            onClick={onNavigateToJobFeed}
            className="btn btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
          >
            <Briefcase size={15} />
            <span>Explore More Jobs</span>
          </button>
        )}
      </div>

      {/* Top Level Tabs: Applications vs Saved Jobs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '20px',
        background: '#ffffff',
        padding: '6px',
        borderRadius: '14px',
        width: 'fit-content',
        maxWidth: '100%',
        flexWrap: 'wrap',
        border: '1px solid var(--border-light)',
      }}>
        <button
          onClick={() => setActiveTab('applications')}
          style={{
            border: 'none',
            background: activeTab === 'applications' ? 'var(--primary-black)' : 'transparent',
            color: activeTab === 'applications' ? '#ffffff' : 'var(--text-secondary)',
            fontWeight: 800,
            fontSize: '0.86rem',
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap',
            transition: 'var(--transition-fast)',
          }}
        >
          <FileText size={15} />
          <span>My Applications ({applications.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          style={{
            border: 'none',
            background: activeTab === 'saved' ? 'var(--primary-black)' : 'transparent',
            color: activeTab === 'saved' ? '#ffffff' : 'var(--text-secondary)',
            fontWeight: 800,
            fontSize: '0.86rem',
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap',
            transition: 'var(--transition-fast)',
          }}
        >
          <Bookmark size={15} />
          <span>Saved Jobs ({savedJobs.length})</span>
        </button>
      </div>

      {activeTab === 'applications' ? (
        <>
          {/* Hero Header */}
          <div className="card-white th-card-pad" style={{
            padding: '32px',
            marginBottom: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '20px',
            }}>
              <div>
                <h1 style={{
                  fontSize: '1.9rem',
                  fontWeight: 800,
                  color: 'var(--primary-black)',
                  letterSpacing: '-0.035em',
                  margin: '0 0 6px 0',
                }}>
                  Application Tracker
                </h1>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Track review status, employer callbacks, and interview requests in real-time.
                </p>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Submitted:</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary-black)' }}>{applications.length}</span>
              </div>
            </div>

            {/* Search & Filter Pills */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              {/* Search Input */}
              <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}>
                <Search size={16} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search by job title, company, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '11px 16px 11px 44px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    background: 'var(--bg-canvas)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Filter Pills */}
              <div className="filter-pills-row" style={{ padding: '0' }}>
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setActiveFilter(f.id)}
                    className={`filter-pill ${activeFilter === f.id ? 'active' : ''}`}
                    style={{ padding: '7px 16px', fontSize: '0.82rem' }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

      {/* Main Content Area */}
      {loading ? (
        <div style={{
          padding: '60px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
        }}>
          <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Loading applications...</span>
        </div>
      ) : error ? (
        <div className="card-white" style={{ padding: '36px', textAlign: 'center' }}>
          <AlertCircle size={32} color="var(--accent-red)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px' }}>Error Loading Applications</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{error}</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="card-white" style={{
          padding: '54px 24px',
          textAlign: 'center',
        }}>
          <Briefcase size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>No applications found</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 22px' }}>
            {activeFilter === 'ALL'
              ? "You haven't submitted any job applications yet. Discover roles matched to your profile and apply with 1-click."
              : `No applications currently in '${activeFilter.replace(/_/g, ' ').toLowerCase()}' stage.`}
          </p>
          {onNavigateToJobFeed && (
            <button
              onClick={onNavigateToJobFeed}
              className="btn btn-primary"
              style={{ padding: '10px 22px', fontSize: '0.88rem' }}
            >
              <Briefcase size={16} />
              <span>Explore Opportunities</span>
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="card-white th-card-pad"
              style={{
                padding: '24px 28px',
                transition: 'var(--transition)',
                border: app.status === 'INTERVIEW_SCHEDULED' ? '1.5px solid var(--primary-black)' : '1px solid var(--border-light)',
              }}
            >
              {/* Top Row: Company Info & Status Badge */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '14px',
                marginBottom: '16px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {/* Company Logo / Monogram */}
                  {app.companyLogoUrl ? (
                    <img
                      src={app.companyLogoUrl}
                      alt={app.companyName}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                      }}
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        border: '1px solid var(--border-light)',
                      }}
                    />
                  ) : null}

                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'var(--primary-black)',
                      color: '#ffffff',
                      display: app.companyLogoUrl ? 'none' : 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '1.15rem',
                      fontFamily: 'var(--font-display)',
                      flexShrink: 0,
                    }}
                  >
                    {app.companyName ? app.companyName.charAt(0).toUpperCase() : 'C'}
                  </div>

                  <div>
                    <h2 style={{
                      fontSize: '1.2rem',
                      fontWeight: 800,
                      color: 'var(--primary-black)',
                      margin: '0 0 4px 0',
                    }}>
                      {app.jobTitle}
                    </h2>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      flexWrap: 'wrap',
                    }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary-black)' }}>{app.companyName}</span>
                      <span>•</span>
                      <span>{app.companyLocation || 'Remote'}</span>
                      <span>•</span>
                      <span>{app.opportunityType}</span>
                    </div>
                  </div>
                </div>

                <div>
                  {getStatusBadge(app.status)}
                </div>
              </div>

              {/* INTERVIEW REQUEST CALLOUT BOX (Indeed Style) */}
              {app.status === 'INTERVIEW_SCHEDULED' && app.interviewScheduledAt && (
                <div style={{
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-strong)',
                  marginBottom: '16px',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '10px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Video size={18} color="var(--primary-black)" />
                      <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)' }}>
                        Interview Requested: {formatDateTime(app.interviewScheduledAt)}
                      </span>
                    </div>

                    {/* Candidate confirmation pill */}
                    {app.candidateInterviewStatus === 'CONFIRMED' ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--accent-green-subtle)',
                        color: 'var(--accent-green)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}>
                        <Check size={13} />
                        <span>You Confirmed</span>
                      </span>
                    ) : app.candidateInterviewStatus === 'RESCHEDULE_REQUESTED' ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: '#fef3c7',
                        color: '#b45309',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}>
                        <Clock size={13} />
                        <span>Reschedule Requested</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Interview Details Subtext */}
                  <div style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    marginBottom: '14px',
                  }}>
                    {app.interviewerName && (
                      <div><strong>Interviewer:</strong> {app.interviewerName}</div>
                    )}
                    {app.interviewNotes && (
                      <div><strong>Agenda / Notes:</strong> {app.interviewNotes}</div>
                    )}
                    {app.meetingLink && (
                      <div>
                        <strong>Meeting Link: </strong>
                        <a
                          href={app.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: 'var(--primary-black)',
                            fontWeight: 700,
                            textDecoration: 'underline',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>Join Meeting</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Candidate Action Buttons (if pending) */}
                  {(!app.candidateInterviewStatus || app.candidateInterviewStatus === 'PENDING') && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleConfirmInterview(app.id)}
                        disabled={actionLoading}
                        className="btn btn-primary"
                        style={{ padding: '8px 18px', fontSize: '0.82rem' }}
                      >
                        <Check size={14} />
                        <span>Confirm Interview</span>
                      </button>

                      <button
                        onClick={() => handleOpenRescheduleModal(app)}
                        disabled={actionLoading}
                        className="btn btn-secondary"
                        style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                      >
                        <Calendar size={14} />
                        <span>Request Alternate Time</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* JOB OFFER EXTENDED CALLOUT BOX */}
              {app.status === 'OFFERED' && (
                <div style={{
                  padding: '18px 22px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)',
                  border: '1.5px solid #86efac',
                  marginBottom: '16px',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '12px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={20} color="#15803d" />
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: '#166534' }}>
                        Official Job Offer Extended!
                      </span>
                    </div>

                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: '#dcfce7',
                      color: '#15803d',
                      border: '1px solid #86efac',
                    }}>
                      Awaiting Your Decision
                    </span>
                  </div>

                  {/* Offer Details */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                    gap: '12px',
                    marginBottom: '14px',
                    padding: '12px 14px',
                    background: '#ffffff',
                    borderRadius: 'var(--radius-xs)',
                    border: '1px solid #dcfce7',
                    fontSize: '0.85rem',
                  }}>
                    {app.offerSalary && (
                      <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>Compensation / Base</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary-black)' }}>
                          {app.offerSalary} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{app.offerCurrency || 'USD'}</span>
                        </div>
                      </div>
                    )}
                    {app.offerJoiningDate && (
                      <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>Proposed Start Date</div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary-black)' }}>
                          {formatDate(app.offerJoiningDate)}
                        </div>
                      </div>
                    )}
                    {app.offerLetterUrl && (
                      <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>Offer Document</div>
                        <a
                          href={app.offerLetterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#15803d',
                            fontWeight: 700,
                            textDecoration: 'underline',
                            fontSize: '0.86rem',
                          }}
                        >
                          <span>Review Offer Letter</span>
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    )}
                  </div>

                  {app.offerNotes && (
                    <div style={{
                      fontSize: '0.84rem',
                      color: 'var(--text-main)',
                      marginBottom: '16px',
                      padding: '10px 14px',
                      background: 'rgba(240, 253, 244, 0.5)',
                      borderRadius: 'var(--radius-xs)',
                      borderLeft: '3px solid #16a34a',
                    }}>
                      <strong>Hiring Team Message: </strong>
                      {app.offerNotes}
                    </div>
                  )}

                  {/* Accept / Decline CTA Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleAcceptOffer(app.id)}
                      disabled={actionLoading}
                      className="btn btn-primary"
                      style={{
                        padding: '10px 22px',
                        fontSize: '0.86rem',
                        background: '#15803d',
                        borderColor: '#15803d',
                      }}
                    >
                      <Check size={15} />
                      <span>Accept Job Offer</span>
                    </button>

                    <button
                      onClick={() => {
                        setDeclineOfferApp(app);
                        setDeclineReason('');
                      }}
                      disabled={actionLoading}
                      className="btn btn-secondary"
                      style={{ padding: '10px 20px', fontSize: '0.86rem', color: 'var(--accent-red)' }}
                    >
                      <X size={15} />
                      <span>Decline Offer</span>
                    </button>
                  </div>
                </div>
              )}

              {/* OFFER ACCEPTED CELEBRATION BOX */}
              {app.status === 'OFFER_ACCEPTED' && (
                <div style={{
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-sm)',
                  background: '#f0fdf4',
                  border: '1.5px solid #86efac',
                  marginBottom: '16px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <CheckCircle2 size={18} color="#15803d" />
                    <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#166534' }}>
                      Offer Accepted — You are joining {app.companyName}!
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#14532d', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    {app.offerSalary && <div><strong>Agreed Salary:</strong> {app.offerSalary} {app.offerCurrency}</div>}
                    {app.offerJoiningDate && <div><strong>Official Start Date:</strong> {formatDate(app.offerJoiningDate)}</div>}
                    {app.offerAcceptedAt && <div><strong>Confirmed on:</strong> {formatDate(app.offerAcceptedAt)}</div>}
                  </div>
                </div>
              )}

              {/* OFFER DECLINED BOX */}
              {app.status === 'OFFER_DECLINED' && (
                <div style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  marginBottom: '16px',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    Offer Declined
                  </div>
                  {app.offerDeclineReason && (
                    <div><strong>Feedback provided:</strong> {app.offerDeclineReason}</div>
                  )}
                </div>
              )}

              {/* Employer Feedback / Callout Message if Under Review or Shortlisted */}
              {app.employerFeedback && app.status !== 'INTERVIEW_SCHEDULED' && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  marginBottom: '16px',
                  fontSize: '0.85rem',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}>
                  <MessageSquare size={16} color="var(--primary-black)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <span style={{ fontWeight: 700 }}>Employer Note: </span>
                    <span>{app.employerFeedback}</span>
                  </div>
                </div>
              )}

              {/* Footer Meta Row & Drawer Trigger */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-light)',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
              }}>
                <div>
                  Applied on {formatDate(app.appliedAt)}
                  {app.reviewedAt && ` • Reviewed on ${formatDate(app.reviewedAt)}`}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && (
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      disabled={actionLoading}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                    >
                      Withdraw
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedApp(app)}
                    className="btn btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                  >
                    <span>View Submission</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      ) : (
        /* ============================================================ */
        /* SAVED JOBS TAB VIEW                                          */
        /* ============================================================ */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Saved Jobs Header Card */}
          <div className="card-white th-card-pad" style={{ padding: '28px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}>
              <div>
                <h1 style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: 'var(--primary-black)',
                  letterSpacing: '-0.035em',
                  margin: '0 0 4px 0',
                }}>
                  Saved Jobs & Bookmarks
                </h1>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Review bookmarked opportunities, keep private notes, and apply when you are ready.
                </p>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <BookmarkCheck size={15} color="var(--primary-black)" />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Saved:</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary-black)' }}>{savedJobs.length}</span>
              </div>
            </div>

            {/* Search Input for Saved */}
            <div style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}>
              <Search size={16} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search saved jobs by title, company, or tech stack..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 16px 11px 44px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-canvas)',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Saved Jobs List */}
          {loadingSaved ? (
            <div style={{
              padding: '60px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
            }}>
              <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Loading saved jobs...</span>
            </div>
          ) : savedJobs.length === 0 ? (
            <div className="card-white" style={{
              padding: '54px 24px',
              textAlign: 'center',
            }}>
              <Bookmark size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>No saved jobs yet</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 22px' }}>
                Found a position you like? Click the bookmark icon in the job feed to save it here for later.
              </p>
              {onNavigateToJobFeed && (
                <button
                  onClick={onNavigateToJobFeed}
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                >
                  <Briefcase size={15} />
                  <span>Browse Jobs Now</span>
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {savedJobs
                .filter((item) => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  const job = item.job;
                  return (
                    (job?.title || '').toLowerCase().includes(q) ||
                    (job?.companyProfile?.companyName || '').toLowerCase().includes(q) ||
                    (job?.department || '').toLowerCase().includes(q)
                  );
                })
                .map((item) => {
                  const job = item.job;
                  if (!job) return null;
                  const hasApplied = applications.some((a) => a.jobId === job.id);

                  return (
                    <div
                      key={item.id}
                      className="card-white th-card-pad"
                      style={{
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        transition: 'var(--transition)',
                      }}
                    >
                      {/* Job Info Header */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}>
                        <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                          <h2 style={{
                            fontSize: '1.18rem',
                            fontWeight: 800,
                            letterSpacing: '-0.02em',
                            margin: '0 0 6px 0',
                            color: 'var(--primary-black)',
                          }}>
                            {job.title}
                          </h2>

                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap',
                            fontSize: '0.85rem',
                            color: 'var(--text-secondary)',
                          }}>
                            <span style={{ fontWeight: 700, color: 'var(--primary-black)' }}>
                              {job.companyProfile?.companyName || 'Company'}
                            </span>
                            <span>•</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <MapPin size={13} />
                              <span>{job.companyProfile?.headquarters || 'Remote'}</span>
                            </span>
                            <span>•</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Briefcase size={13} />
                              <span>{job.opportunityType}</span>
                            </span>
                          </div>
                        </div>

                        {/* Top Action: Remove Bookmark */}
                        <button
                          onClick={() => handleRemoveSavedJob(job.id)}
                          className="icon-btn"
                          title="Remove from saved jobs"
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            color: 'var(--accent-red)',
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {/* Personal Notes Box */}
                      <div style={{
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-light)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}>
                        <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                          <div style={{
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                            color: 'var(--text-muted)',
                            marginBottom: '4px',
                          }}>
                            Personal Notes
                          </div>
                          <p style={{
                            fontSize: '0.84rem',
                            color: item.notes ? 'var(--text-main)' : 'var(--text-muted)',
                            fontStyle: item.notes ? 'normal' : 'italic',
                            margin: 0,
                            lineHeight: 1.5,
                          }}>
                            {item.notes || 'No personal notes added yet. Add interview reminders, target salary, or contact names.'}
                          </p>
                        </div>

                        <button
                          onClick={() => handleOpenEditNote(item)}
                          className="btn btn-secondary"
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.74rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            flexShrink: 0,
                          }}
                        >
                          <Edit3 size={12} />
                          <span>{item.notes ? 'Edit' : 'Add Note'}</span>
                        </button>
                      </div>

                      {/* Card Footer: Status & Apply Action */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '12px',
                        borderTop: '1px solid var(--border-light)',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Saved on {formatDate(item.savedAt)}
                        </div>

                        <div>
                          {hasApplied ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 14px',
                              borderRadius: 'var(--radius-full)',
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                            }}>
                              <CheckCircle2 size={14} />
                              <span>Already Applied</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                setApplyModalJob(job);
                                setApplyCoverNote('');
                              }}
                              className="btn btn-primary"
                              style={{
                                padding: '6px 16px',
                                fontSize: '0.82rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <Send size={13} />
                              <span>Apply Now</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* APPLICATION DETAILS SLIDE-OVER / MODAL                        */}
      {/* ============================================================ */}
      {selectedApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 60,
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            maxWidth: '620px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            boxShadow: 'var(--shadow-modal)',
            position: 'relative',
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '20px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--border-light)',
            }}>
              <div>
                <div style={{ marginBottom: '6px' }}>{getStatusBadge(selectedApp.status)}</div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                  {selectedApp.jobTitle}
                </h2>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {selectedApp.companyName} • {selectedApp.companyLocation}
                </div>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="icon-btn"
                style={{ width: '36px', height: '36px' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Application Timeline / Stages */}
            <div style={{
              background: 'var(--bg-canvas)',
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '10px', color: 'var(--primary-black)' }}>
                Application Journey
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={15} color="var(--accent-green)" />
                  <span><strong>Application Submitted:</strong> {formatDate(selectedApp.appliedAt)}</span>
                </div>
                {selectedApp.reviewedAt && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={15} color="var(--accent-green)" />
                    <span><strong>Application Reviewed:</strong> {formatDate(selectedApp.reviewedAt)}</span>
                  </div>
                )}
                {selectedApp.interviewScheduledAt && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={15} color="var(--accent-green)" />
                    <span><strong>Interview Requested:</strong> {formatDateTime(selectedApp.interviewScheduledAt)}</span>
                  </div>
                )}
                {selectedApp.offerExtendedAt && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={15} color="var(--accent-green)" />
                    <span><strong>Offer Extended:</strong> {formatDate(selectedApp.offerExtendedAt)} ({selectedApp.offerSalary} {selectedApp.offerCurrency})</span>
                  </div>
                )}
                {selectedApp.offerAcceptedAt && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={15} color="var(--accent-green)" />
                    <span><strong>Offer Accepted:</strong> {formatDate(selectedApp.offerAcceptedAt)}</span>
                  </div>
                )}
                {selectedApp.offerDeclinedAt && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={15} color="var(--accent-red)" />
                    <span><strong>Offer Declined:</strong> {formatDate(selectedApp.offerDeclinedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Submitted Candidate Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Candidate Name & Title</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{selectedApp.candidateFullName} ({selectedApp.candidateHeadline || 'Candidate'})</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Contact Email</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{selectedApp.candidateEmail}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Contact Phone</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{selectedApp.candidatePhone || 'Not provided'}</div>
                </div>
              </div>

              {selectedApp.coverNote && (
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '4px' }}>Cover Note</div>
                  <div style={{
                    fontSize: '0.88rem',
                    lineHeight: 1.6,
                    padding: '12px',
                    borderRadius: 'var(--radius-xs)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                  }}>
                    {selectedApp.coverNote}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '4px' }}>Attached Resume</div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-xs)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  gap: '10px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <FileText size={16} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {selectedApp.resumeFileName || 'Resume.pdf'}
                    </span>
                  </div>
                  {selectedApp.resumeUrl && (
                    <a
                      href={selectedApp.resumeUrl.includes('token=') ? selectedApp.resumeUrl : `${selectedApp.resumeUrl}${selectedApp.resumeUrl.includes('?') ? '&' : '?'}token=${encodeURIComponent(localStorage.getItem('talenthive_token') || '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}
                    >
                      <Download size={12} />
                      <span>View File</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setSelectedApp(null)}
                className="btn btn-secondary"
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* RESCHEDULE REQUEST MODAL                                     */}
      {/* ============================================================ */}
      {rescheduleModalApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 65,
          padding: '20px',
        }}>
          <div className="card-white" style={{
            maxWidth: '500px',
            width: '100%',
            padding: '28px',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                Request Alternate Interview Time
              </h3>
              <button
                onClick={() => setRescheduleModalApp(null)}
                className="icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Let {rescheduleModalApp.companyName} know what days and times work better for your schedule:
            </p>

            <textarea
              rows={4}
              placeholder="e.g. I am unavailable on Thursday afternoon due to a prior conflict. Would Friday morning between 10am-1pm IST or Monday work instead?"
              value={rescheduleNote}
              onChange={(e) => setRescheduleNote(e.target.value)}
              className="form-input"
              style={{ width: '100%', marginBottom: '20px', resize: 'vertical', lineHeight: 1.5 }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setRescheduleModalApp(null)}
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                onClick={handleSubmitReschedule}
                disabled={actionLoading}
                className="btn btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                {actionLoading ? 'Sending...' : 'Send Reschedule Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* EDIT SAVED JOB PERSONAL NOTE MODAL                           */}
      {/* ============================================================ */}
      {editingNoteJob && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 70,
          padding: '20px',
        }}>
          <div className="card-white" style={{
            maxWidth: '520px',
            width: '100%',
            padding: '28px',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                  Personal Application Notes
                </h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {editingNoteJob.job?.title} at {editingNoteJob.job?.companyProfile?.companyName}
                </div>
              </div>
              <button
                onClick={() => setEditingNoteJob(null)}
                className="icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveNoteSubmit}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                These notes are completely private to you. Keep track of referral connections, interview prep ideas, or questions for the recruiter.
              </p>

              <textarea
                rows={4}
                placeholder="e.g. Discuss micro-frontend experience with Elena. Mention Razorpay payment idempotency work."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="form-input"
                style={{ width: '100%', marginBottom: '20px', resize: 'vertical', lineHeight: 1.5, fontSize: '0.88rem' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingNoteJob(null)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* QUICK APPLY MODAL FOR SAVED JOB                              */}
      {/* ============================================================ */}
      {applyModalJob && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 70,
          padding: '20px',
        }}>
          <div className="card-white" style={{
            maxWidth: '520px',
            width: '100%',
            padding: '28px',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                  Apply to {applyModalJob.companyProfile?.companyName || 'Company'}
                </h3>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {applyModalJob.title}
                </div>
              </div>
              <button
                onClick={() => setApplyModalJob(null)}
                className="icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-canvas)',
              fontSize: '0.82rem',
              color: 'var(--accent-green)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '16px',
            }}>
              <CheckCircle2 size={14} />
              <span>Your default TalentHive resume and profile will be attached</span>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Note to hiring team (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Briefly state why you're a standout fit for this role..."
                value={applyCoverNote}
                onChange={(e) => setApplyCoverNote(e.target.value)}
                className="form-input"
                style={{ width: '100%', resize: 'vertical', lineHeight: 1.5, fontSize: '0.86rem' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={applying}
                onClick={handleConfirmApplySaved}
                className="btn btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ============================================================ */}
      {/* DECLINE OFFER MODAL                                          */}
      {/* ============================================================ */}
      {declineOfferApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 75,
          padding: '20px',
        }}>
          <div className="card-white" style={{
            maxWidth: '500px',
            width: '100%',
            padding: '28px',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--accent-red)' }}>
                  Decline Job Offer
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {declineOfferApp.jobTitle} at {declineOfferApp.companyName}
                </div>
              </div>
              <button
                onClick={() => setDeclineOfferApp(null)}
                className="icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeclineOfferSubmit}>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Please share any feedback for {declineOfferApp.companyName} regarding why you are declining (e.g. accepted another role, compensation, timing, etc.):
              </p>

              <textarea
                rows={4}
                required
                placeholder="e.g. Thank you so much for the offer. However, I have decided to accept another opportunity that aligns more closely with my current career goals..."
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                className="form-input"
                style={{ width: '100%', marginBottom: '20px', resize: 'vertical', lineHeight: 1.5, fontSize: '0.86rem' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setDeclineOfferApp(null)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '0.85rem', background: 'var(--accent-red)', borderColor: 'var(--accent-red)' }}
                >
                  {actionLoading ? 'Declining...' : 'Confirm Decline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationTrackerPage;
