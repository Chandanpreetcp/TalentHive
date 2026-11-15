import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { jobApi } from '../api/jobApi';
import { applicationApi } from '../api/applicationApi';
import { savedJobApi } from '../api/savedJobApi';
import { resumeApi } from '../api/resumeApi';
import {
  Search, MapPin, Briefcase, Building2, CheckCircle2,
  Bookmark, BookmarkCheck, Share2, Shield, ShieldCheck, Sparkles,
  X, Send, Check, AlertCircle, FileText, UploadCloud, Plus, ExternalLink
} from 'lucide-react';

const FILTER_PILLS = [
  { id: 'all', label: 'All Opportunities' },
  { id: 'talenthive-official', label: '⚡ From TalentHive' },
  { id: 'talenthive', label: 'Thru TalentHive' },
  { id: 'direct', label: 'Direct Apply' },
  { id: 'saved', label: 'Saved Jobs' },
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'fulltime', label: 'Full-time' },
];

export const JobFeedPage = ({ onNavigateToProfile, onNavigateToApplications }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Interactive user actions
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [applicationsMap, setApplicationsMap] = useState(new Map());
  const [candidateResumes, setCandidateResumes] = useState([]);
  const [selectedResumeFileName, setSelectedResumeFileName] = useState('');
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applyCoverNote, setApplyCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const feedFileInputRef = useRef(null);

  const handleQuickResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const res = await resumeApi.uploadResume(file, file.name.replace(/\.[^/.]+$/, ''), false);
      if (res && res.data) {
        setCandidateResumes((prev) => [res.data, ...prev]);
        setSelectedResumeFileName(res.data.fileName);
        showToast('Resume uploaded from your computer and attached!');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    if (user && user.role === 'CANDIDATE') {
      // Load candidate's applications
      applicationApi.getMyApplications().then((res) => {
        if (res && res.data && Array.isArray(res.data)) {
          setAppliedJobs(new Set(res.data.map((app) => app.jobId)));
          setApplicationsMap(new Map(res.data.map((app) => [app.jobId, app])));
        }
      }).catch((e) => console.warn('Could not load applied jobs:', e));

      // Load candidate's saved jobs from backend
      savedJobApi.getSavedJobs().then((res) => {
        if (res && res.data && Array.isArray(res.data)) {
          setSavedJobs(new Set(res.data.map((item) => item.job ? item.job.id : item.jobId)));
        }
      }).catch((e) => console.warn('Could not load saved jobs:', e));

      // Load candidate's resumes
      resumeApi.getMyResumes().then((res) => {
        if (res && res.data && Array.isArray(res.data)) {
          setCandidateResumes(res.data);
          const defaultResume = res.data.find((r) => r.isDefault) || res.data[0];
          if (defaultResume) {
            setSelectedResumeFileName(defaultResume.fileName);
          }
        }
      }).catch((e) => console.warn('Could not load resumes:', e));
    }
  }, [user]);

  const fetchJobs = async (query = searchQuery, loc = searchLocation) => {
    setLoading(true);
    setError('');
    try {
      const response = await jobApi.getJobs(query, loc);
      const jobList = response?.data || [];
      setJobs(jobList);
      if (jobList.length > 0) {
        setSelectedJob(jobList[0]);
      } else {
        setSelectedJob(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load job listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(searchQuery, searchLocation);
  };

  const handleToggleSaveJob = async (e, jobId) => {
    e.stopPropagation();
    if (isAdmin) {
      showToast('Saving jobs is disabled in Admin mode');
      return;
    }
    if (!user) {
      showToast('Please sign in to save jobs');
      return;
    }
    try {
      const res = await savedJobApi.toggleSaveJob(jobId);
      setSavedJobs((prev) => {
        const next = new Set(prev);
        if (res && res.data) {
          next.add(jobId);
          showToast('Job saved to your bookmarks');
        } else {
          next.delete(jobId);
          showToast('Job removed from saved list');
        }
        return next;
      });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update bookmark');
    }
  };

  const handleOpenApplyModal = (job) => {
    if (isAdmin) {
      showToast('Applying to jobs is disabled in Admin mode');
      return;
    }
    setApplyModalJob(job);
    setApplyCoverNote('');
    setApplySuccess(false);
    if (candidateResumes.length > 0 && !selectedResumeFileName) {
      const def = candidateResumes.find((r) => r.isDefault) || candidateResumes[0];
      setSelectedResumeFileName(def.fileName);
    }
  };

  const handleConfirmApply = async () => {
    if (!applyModalJob) return;
    setApplying(true);
    try {
      const selectedResumeObj = candidateResumes.find((r) => r.fileName === selectedResumeFileName);
      const resumeDownloadUrl = selectedResumeObj ? `/api/candidate/resumes/download/${selectedResumeObj.id}` : undefined;

      const applyRes = await applicationApi.applyJob({
        jobId: applyModalJob.id,
        resumeFileName: selectedResumeFileName || undefined,
        resumeUrl: resumeDownloadUrl,
        coverNote: applyCoverNote.trim() || null,
      });
      setAppliedJobs((prev) => new Set(prev).add(applyModalJob.id));
      if (applyRes && applyRes.data) {
        setApplicationsMap((prev) => new Map(prev).set(applyModalJob.id, applyRes.data));
      }
      setApplySuccess(true);
      showToast(`Application successfully submitted to ${applyModalJob.companyName}!`);
      setTimeout(() => {
        setApplyModalJob(null);
        setApplySuccess(false);
        setApplyCoverNote('');
      }, 2000);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleShareJob = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showToast('Job opening link copied to clipboard');
    });
  };

  // Filter jobs by active quick-filter chip
  const filteredJobs = jobs.filter((job) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'talenthive-official') {
      return Boolean(
        job.postedByAdmin ||
        job.companyName?.trim()?.toLowerCase() === 'talenthive' ||
        job.companyName?.trim()?.toLowerCase() === 'talenthive official'
      );
    }
    if (activeFilter === 'talenthive') {
      return !job.hiringType || job.hiringType === 'THRU_TALENTHIVE' || job.hiringType === 'HIRE_WITH_TALENTHIVE' || job.hiringType === 'RECRUITER_LED';
    }
    if (activeFilter === 'direct') {
      return job.hiringType === 'DIRECT' || job.hiringType === 'DIRECT_HIRING';
    }
    if (activeFilter === 'saved') {
      return savedJobs.has(job.id);
    }
    if (activeFilter === 'remote') {
      return (job.opportunityType || '').toLowerCase().includes('remote');
    }
    if (activeFilter === 'hybrid') {
      return (job.opportunityType || '').toLowerCase().includes('hybrid');
    }
    if (activeFilter === 'fulltime') {
      return (job.opportunityType || '').toLowerCase().includes('full-time');
    }
    return true;
  });

  return (
    <div style={{
      maxWidth: '1240px',
      margin: '0 auto',
      padding: '32px 20px 80px',
      width: '100%',
    }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: 'var(--primary-black)',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: 'var(--radius-full)',
          boxShadow: 'var(--shadow-modal)',
          fontSize: '0.88rem',
          fontWeight: 600,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'fadeIn 0.2s ease',
        }}>
          <CheckCircle2 size={16} color="var(--accent-green)" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Exploration Mode Banner */}
      {isAdmin && (
        <div style={{
          padding: '12px 18px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-canvas)',
          border: '1.5px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            <Shield size={18} color="var(--primary-black)" />
            <span><strong>Admin Exploration Mode:</strong> You are exploring public job listings. Applying, saving bookmarks, and submitting applications are disabled for administrator accounts.</span>
          </div>
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-black)',
            color: '#ffffff'
          }}>
            VIEW-ONLY PREVIEW
          </span>
        </div>
      )}

      {/* Indeed-Style Dual Search Bar Header */}
      <div style={{ marginBottom: '28px' }}>
        <form onSubmit={handleSearchSubmit} style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-card)',
          border: '1.5px solid var(--border-light)',
          padding: '6px 8px',
          gap: '8px',
        }}>
          {/* "What" input */}
          <div style={{
            flex: '1 1 300px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
          }}>
            <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                What
              </span>
              <input
                type="text"
                placeholder="Job title, keywords, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  width: '100%',
                  background: 'transparent',
                }}
              />
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: '1px', height: '36px', background: 'var(--border-light)' }} className="hide-mobile" />

          {/* "Where" input */}
          <div style={{
            flex: '1 1 240px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
          }}>
            <MapPin size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                Where
              </span>
              <input
                type="text"
                placeholder="City, region, or 'Remote'..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  width: '100%',
                  background: 'transparent',
                }}
              />
            </div>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              padding: '14px 28px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.92rem',
              fontWeight: 700,
              minWidth: '130px',
            }}
          >
            Find jobs
          </button>
        </form>

        {/* Filter Pills Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '16px',
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {FILTER_PILLS.filter((pill) => !isAdmin || pill.id !== 'saved').map((pill) => {
              const active = activeFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  onClick={() => setActiveFilter(pill.id)}
                  style={{
                    border: '1px solid',
                    borderColor: active ? 'var(--primary-black)' : 'var(--border-light)',
                    background: active ? 'var(--primary-black)' : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)',
                    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.1)' : 'var(--shadow-sm)',
                  }}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filteredJobs.length} {filteredJobs.length === 1 ? 'job opportunity' : 'job opportunities'} found
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--accent-red-subtle)',
          color: 'var(--accent-red)',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div style={{
          minHeight: '45vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
        }}>
          <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>Discovering active opportunities on TalentHive...</span>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card-white" style={{
          padding: '60px 20px',
          textAlign: 'center',
        }}>
          <Briefcase size={40} style={{ opacity: 0.35, marginBottom: '14px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>No matches found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 20px' }}>
            We couldn't find active requisitions matching "{searchQuery || activeFilter}". Try adjusting keywords, removing location filters, or explore all opportunities.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSearchLocation('');
              setActiveFilter('all');
              fetchJobs('', '');
            }}
            className="btn btn-secondary"
            style={{ padding: '8px 20px', fontSize: '0.86rem' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Indeed-Style Master-Detail Split Screen */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}>
          {/* Left Column: Job Cards Feed */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredJobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              const isSaved = savedJobs.has(job.id);
              const isApplied = appliedJobs.has(job.id);
              const isThruTalentHive = Boolean(
                job.postedByAdmin ||
                job.companyName?.trim()?.toLowerCase() === 'talenthive' ||
                job.companyName?.trim()?.toLowerCase() === 'talenthive official' ||
                job.hiringType === 'THRU_TALENTHIVE' ||
                job.hiringType === 'HIRE_WITH_TALENTHIVE'
              );

              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  style={{
                    padding: '22px 24px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: isSelected ? '2px solid var(--primary-black)' : '1px solid var(--border-light)',
                    boxShadow: isSelected ? 'var(--shadow-card-hover)' : 'var(--shadow-sm)',
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      {/* Urgently Hiring / New Pill / Hiring Type */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--bg-canvas)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-light)',
                        }}>
                          Actively Recruiting
                        </span>

                        {Boolean(job.postedByAdmin || job.companyName?.trim()?.toLowerCase() === 'talenthive' || job.companyName?.trim()?.toLowerCase() === 'talenthive official') ? (
                          <>
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              background: 'var(--primary-black)',
                              color: '#ffffff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}>
                              <Sparkles size={11} color="#facc15" />
                              TalentHive Official
                            </span>
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              border: '1px solid #bfdbfe',
                            }}>
                              Direct on Platform
                            </span>
                          </>
                        ) : (job.hiringType === 'DIRECT' || job.hiringType === 'DIRECT_HIRING') ? (
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: '#f1f5f9',
                            color: '#334155',
                            border: '1px solid #cbd5e1',
                          }}>
                            Direct Hiring
                          </span>
                        ) : (
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                          }}>
                            Thru TalentHive
                          </span>
                        )}

                        {isApplied && (
                          <span style={{
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--accent-green-subtle)',
                            color: 'var(--accent-green)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                          }}>
                            ✓ Applied {applicationsMap.get(job.id)?.status ? `• ${applicationsMap.get(job.id).status.replace(/_/g, ' ')}` : ''}
                          </span>
                        )}
                      </div>

                      <h3 style={{
                        fontSize: '1.15rem',
                        fontWeight: 800,
                        color: 'var(--primary-black)',
                        lineHeight: 1.3,
                        marginBottom: '4px',
                      }}>
                        {job.title}
                      </h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        <span style={{ fontWeight: 700, color: isThruTalentHive ? 'var(--primary-black)' : 'var(--text-secondary)' }}>
                          {isThruTalentHive ? 'TalentHive' : (job.companyName || 'Verified Employer')}
                        </span>
                        {isThruTalentHive && job.clientCompanyName && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            (for {job.clientCompanyName})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bookmark Action */}
                    <button
                      onClick={(e) => handleToggleSaveJob(e, job.id)}
                      className="icon-btn"
                      title={isSaved ? 'Remove bookmark' : 'Save job'}
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '10px',
                        color: isSaved ? 'var(--primary-black)' : 'var(--text-muted)',
                      }}
                    >
                      {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                    </button>
                  </div>

                  {/* Metadata Tags (Indeed-Style) */}
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    margin: '12px 0 14px',
                    fontSize: '0.76rem',
                  }}>
                    {job.opportunityType && (
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-light)',
                        fontWeight: 600,
                        color: 'var(--text-main)',
                      }}>
                        {job.opportunityType}
                      </span>
                    )}

                    {job.department && (
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-light)',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}>
                        {job.department}
                      </span>
                    )}

                    {job.openings && (
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--accent-green-subtle)',
                        color: 'var(--accent-green)',
                        fontWeight: 700,
                      }}>
                        {job.openings} {job.openings === 1 ? 'Opening' : 'Openings'}
                      </span>
                    )}
                  </div>

                  {/* Description Snippet */}
                  <p style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    marginBottom: '14px',
                  }}>
                    {job.jobDescription}
                  </p>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-subtle)',
                  }}>
                    <span>Posted {job.postedAt ? new Date(job.postedAt).toLocaleDateString() : 'Recently'}</span>
                    {isAdmin ? (
                      <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>View Details →</span>
                    ) : isApplied ? (
                      <span style={{ fontWeight: 700, color: '#15803d' }}>View Application →</span>
                    ) : (job.hiringType === 'DIRECT' || job.hiringType === 'DIRECT_HIRING') ? (
                      <span style={{ fontWeight: 700, color: 'var(--primary-black)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <span>Apply on employer site</span>
                        <ExternalLink size={11} />
                      </span>
                    ) : (
                      <span style={{ fontWeight: 700, color: 'var(--primary-black)' }}>Apply on TalentHive →</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed Job View (Sticky Pane) */}
          {selectedJob && (
            <div style={{
              position: 'sticky',
              top: '90px',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-card)',
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              maxHeight: 'calc(100vh - 120px)',
              overflowY: 'auto',
            }}>
              {/* Header */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--accent-green-subtle)',
                    color: 'var(--accent-green)',
                  }}>
                    Verified Opportunity
                  </span>

                  {Boolean(selectedJob.postedByAdmin || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive' || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive official') ? (
                    <>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--primary-black)',
                        color: '#ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}>
                        <Sparkles size={12} color="#facc15" />
                        TalentHive Official Listing
                      </span>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                      }}>
                        Direct on Platform • 1-Click Apply
                      </span>
                    </>
                  ) : (selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING') ? (
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: '#f1f5f9',
                      color: '#334155',
                      border: '1px solid #cbd5e1',
                    }}>
                      Direct Hiring • Employer Site
                    </span>
                  ) : (
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: '#eff6ff',
                      color: '#1d4ed8',
                      border: '1px solid #bfdbfe',
                    }}>
                      Thru TalentHive • 1-Click Apply
                    </span>
                  )}

                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Requisition #{selectedJob.id}
                  </span>
                </div>

                <h2 style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  letterSpacing: '-0.025em',
                  color: 'var(--primary-black)',
                  lineHeight: 1.25,
                  marginBottom: '8px',
                }}>
                  {selectedJob.title}
                </h2>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '1.02rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '16px',
                }}>
                  <Building2 size={18} />
                  <span>
                    {Boolean(selectedJob.postedByAdmin || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive' || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive official' || selectedJob.hiringType === 'THRU_TALENTHIVE' || selectedJob.hiringType === 'HIRE_WITH_TALENTHIVE')
                      ? 'TalentHive'
                      : (selectedJob.companyName || 'Verified Employer')}
                    {Boolean(selectedJob.postedByAdmin || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive' || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive official' || selectedJob.hiringType === 'THRU_TALENTHIVE' || selectedJob.hiringType === 'HIRE_WITH_TALENTHIVE') && selectedJob.clientCompanyName && (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '6px' }}>
                        (for {selectedJob.clientCompanyName})
                      </span>
                    )}
                  </span>
                </div>

                {/* TalentHive Official Listing Notice Card */}
                {Boolean(selectedJob.postedByAdmin || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive' || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive official') && (
                  <div style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-canvas)',
                    border: '1.5px solid var(--primary-black)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    marginBottom: '18px',
                  }}>
                    <ShieldCheck size={20} color="var(--primary-black)" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--primary-black)', marginBottom: '2px' }}>
                        Direct Requisition from TalentHive
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        This position is posted directly by the TalentHive administration team. Applications submitted here are received and reviewed directly on TalentHive with priority status updates.
                      </div>
                    </div>
                  </div>
                )}

                {/* State Sync: If Already Applied, show prominent status banner */}
                {appliedJobs.has(selectedJob.id) && (
                  <div style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-sm)',
                    background: '#f0fdf4',
                    border: '1.5px solid #86efac',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '18px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle2 size={18} color="#15803d" />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#166534' }}>
                          You applied for this position {applicationsMap.get(selectedJob.id)?.appliedAt ? `on ${new Date(applicationsMap.get(selectedJob.id).appliedAt).toLocaleDateString()}` : ''}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 500 }}>
                          Current Status: <strong>{applicationsMap.get(selectedJob.id)?.status?.replace(/_/g, ' ') || 'UNDER REVIEW'}</strong>
                        </div>
                      </div>
                    </div>
                    {onNavigateToApplications && (
                      <button
                        onClick={onNavigateToApplications}
                        className="btn btn-secondary"
                        style={{ padding: '6px 14px', fontSize: '0.78rem', background: '#ffffff', color: '#15803d', borderColor: '#86efac' }}
                      >
                        <span>View in Tracker →</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Primary Actions (Indeed-Style Hiring Type CTAs) */}
                {isAdmin ? (
                  <div style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-canvas)',
                    border: '1.5px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    width: '100%',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      <Shield size={18} color="var(--primary-black)" />
                      <span><strong>Admin Preview Mode:</strong> Applying and saving are disabled. You can review all details, descriptions, and employer links.</span>
                    </div>
                    {selectedJob.externalApplyUrl && (
                      <a
                        href={selectedJob.externalApplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ padding: '7px 14px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        <span>Inspect External ATS Link</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {appliedJobs.has(selectedJob.id) ? (
                        <button
                          disabled
                          className="btn btn-primary"
                          style={{
                            padding: '12px 28px',
                            fontSize: '0.92rem',
                            borderRadius: 'var(--radius-full)',
                            fontWeight: 700,
                            opacity: 0.75,
                            cursor: 'default',
                          }}
                        >
                          <Check size={16} />
                          <span>Application Submitted</span>
                        </button>
                      ) : (selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING') ? (
                        <button
                          onClick={() => {
                            if (selectedJob.externalApplyUrl) {
                              window.open(selectedJob.externalApplyUrl, '_blank', 'noopener,noreferrer');
                            } else {
                              showToast('Direct employer ATS URL not configured');
                            }
                          }}
                          className="btn btn-primary"
                          style={{
                            padding: '12px 28px',
                            fontSize: '0.92rem',
                            borderRadius: 'var(--radius-full)',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <span>Apply on employer site</span>
                          <ExternalLink size={15} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenApplyModal(selectedJob)}
                          className="btn btn-primary"
                          style={{
                            padding: '12px 28px',
                            fontSize: '0.92rem',
                            borderRadius: 'var(--radius-full)',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <Send size={15} />
                          <span>
                            {Boolean(selectedJob.postedByAdmin || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive' || selectedJob.companyName?.trim()?.toLowerCase() === 'talenthive official')
                              ? 'Apply on TalentHive (Direct)'
                              : 'Apply on TalentHive'}
                          </span>
                        </button>
                      )}

                      <button
                        onClick={(e) => handleToggleSaveJob(e, selectedJob.id)}
                        className="btn btn-secondary"
                        style={{ padding: '12px 18px', fontSize: '0.9rem' }}
                      >
                        {savedJobs.has(selectedJob.id) ? (
                          <>
                            <BookmarkCheck size={16} color="var(--primary-black)" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark size={16} />
                            <span>Save</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleShareJob(selectedJob)}
                        className="icon-btn"
                        title="Share opening"
                        style={{ width: '42px', height: '42px', borderRadius: '50%' }}
                      >
                        <Share2 size={16} />
                      </button>
                    </div>

                    {/* Subtext explaining hiring model */}
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                      {appliedJobs.has(selectedJob.id) ? (
                        <span>Your application is currently active. You can track progress or review callbacks in your tracker.</span>
                      ) : (selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING') ? (
                        <span>Direct hiring: Clicking will take you to {selectedJob.companyName}'s official career portal or ATS to complete your application.</span>
                      ) : (
                        <span>Thru TalentHive: 1-click application handled completely inside TalentHive with your verified candidate profile and selected resume.</span>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Highlights Metric Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '12px',
                padding: '18px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Schedule / Mode</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '2px' }}>
                    {selectedJob.opportunityType || 'Full-time'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Department</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '2px' }}>
                    {selectedJob.department || 'General'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Open Positions</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '2px' }}>
                    {selectedJob.openings || 1} Openings
                  </div>
                </div>
              </div>

              {/* Full Job Description */}
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '10px', color: 'var(--text-main)' }}>
                  Job Description & Qualifications
                </h3>
                <div style={{
                  fontSize: '0.9rem',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-line',
                }}>
                  {selectedJob.jobDescription}
                </div>
              </div>

              {/* Company Info Footer Box */}
              <div style={{
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Hiring Organization
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  {selectedJob.companyName}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Positions are reviewed directly by the internal talent recruitment team.
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= EASY APPLY MODAL (Indeed-Style 1-Click Profile Submit) ================= */}
      {!isAdmin && applyModalJob && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white" style={{
            width: '100%',
            maxWidth: '540px',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <span style={{ fontSize: '0.74rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Thru TalentHive Application
                </span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginTop: '2px', color: 'var(--text-main)' }}>
                  Apply to {applyModalJob.companyName}
                </h2>
              </div>
              <button onClick={() => setApplyModalJob(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            {applySuccess ? (
              <div style={{ textAlign: 'center', padding: '36px 12px' }}>
                <CheckCircle2 size={48} color="var(--accent-green)" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>Application Submitted!</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Your verified TalentHive profile and resume were forwarded to {applyModalJob.companyName}'s hiring team.
                </p>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
                  Applying for <strong style={{ color: 'var(--text-main)' }}>{applyModalJob.title}</strong>
                </p>

                {/* Candidate Info Snapshot */}
                <div style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '20px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                      {user?.firstName} {user?.lastName}
                    </div>
                    {onNavigateToProfile && (
                      <button
                        onClick={() => {
                          setApplyModalJob(null);
                          onNavigateToProfile();
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-main)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Email: <strong>{user?.email}</strong>
                  </div>
                  {user?.phone && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Phone: <strong>{user.phone}</strong>
                    </div>
                  )}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    color: 'var(--accent-green)',
                    fontWeight: 700,
                    marginTop: '4px',
                  }}>
                    <CheckCircle2 size={13} />
                    <span>TalentHive Candidate Profile Attached</span>
                  </div>
                </div>

                {/* Resume Selection */}
                {candidateResumes.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-black)' }}>
                        Select Resume for this Application
                      </label>
                      {onNavigateToProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setApplyModalJob(null);
                            onNavigateToProfile();
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          Manage Resumes
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {candidateResumes.map((r) => (
                        <div
                          key={r.id}
                          onClick={() => setSelectedResumeFileName(r.fileName)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-sm)',
                            border: selectedResumeFileName === r.fileName ? '2px solid var(--primary-black)' : '1px solid var(--border-light)',
                            background: selectedResumeFileName === r.fileName ? '#ffffff' : 'var(--bg-canvas)',
                            cursor: 'pointer',
                            transition: 'var(--transition-fast)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <FileText size={16} color={selectedResumeFileName === r.fileName ? '#0c0d11' : '#6b7280'} />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary-black)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>{r.title}</span>
                                {r.isDefault && (
                                  <span style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 600,
                                    padding: '1px 5px',
                                    borderRadius: '3px',
                                    background: '#0c0d11',
                                    color: '#ffffff',
                                  }}>
                                    DEFAULT
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                {r.fileName} • {r.fileSizeBytes ? `${Math.round(r.fileSizeBytes / 1024)} KB` : '420 KB'}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <a
                              href={resumeApi.getDownloadUrl(r.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Open resume in separate tab"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                fontSize: '0.72rem',
                                color: 'var(--text-secondary)',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                background: '#f1f2f4',
                                textDecoration: 'none',
                              }}
                            >
                              <span>View</span>
                              <ExternalLink size={10} />
                            </a>
                            {selectedResumeFileName === r.fileName && (
                              <Check size={16} color="#0c0d11" strokeWidth={2.5} />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Quick upload from computer input & button */}
                    <input
                      type="file"
                      ref={feedFileInputRef}
                      accept=".pdf,.doc,.docx"
                      onChange={handleQuickResumeUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      disabled={uploadingResume}
                      onClick={() => feedFileInputRef.current?.click()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '9px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px dashed var(--border-light)',
                        background: 'var(--bg-canvas)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--text-main)',
                        cursor: 'pointer',
                        marginTop: '8px',
                        width: '100%',
                        transition: 'var(--transition-fast)',
                      }}
                    >
                      <UploadCloud size={14} />
                      <span>{uploadingResume ? 'Uploading resume...' : 'Upload different resume from computer (.pdf, .docx)'}</span>
                    </button>
                  </div>
                )}

                {/* Optional Note to Recruiter */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Note to hiring team (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Briefly highlight relevant experience or why this position excites you..."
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
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={applying}
                    onClick={handleConfirmApply}
                    className="btn btn-primary"
                    style={{ minWidth: '160px' }}
                  >
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
