import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { jobApi } from '../api/jobApi';
import { applicationApi } from '../api/applicationApi';
import { savedJobApi } from '../api/savedJobApi';
import { resumeApi } from '../api/resumeApi';
import { candidateProfileApi } from '../api/candidateProfileApi';
import {
  Search, MapPin, Briefcase, Building2, CheckCircle2,
  Bookmark, BookmarkCheck, Share2, Shield, Sparkles,
  X, Send, Check, AlertCircle, FileText, ExternalLink,
  ArrowUpDown, ArrowLeft, Award, Clock, Users, Zap
} from 'lucide-react';

const FILTER_PILLS = [
  { id: 'all', label: 'All Jobs' },
  { id: 'easily-apply', label: '⚡ Easily apply' },
  { id: 'direct', label: 'Direct apply' },
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'fulltime', label: 'Full-time' },
  { id: 'saved', label: 'Saved jobs' },
];

const EXTRACTABLE_TECH = [
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java', 'Golang',
  'Rust', 'C++', 'SQL', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'GCP',
  'Docker', 'Kubernetes', 'GraphQL', 'REST', 'Next.js', 'Vue', 'Angular',
  'Tailwind', 'Spring Boot', 'Kafka', 'AI', 'Machine Learning', 'vLLM',
  'TensorRT', 'Distributed Systems', 'Microservices', 'CI/CD', 'Git', 'Linux',
  'System Design', 'Agile', 'Figma', 'UI/UX'
];

const extractJobSkills = (job) => {
  if (!job) return [];
  const text = `${job.title || ''} ${job.department || ''} ${job.jobRole || ''} ${job.jobDescription || ''}`.toLowerCase();
  const matched = EXTRACTABLE_TECH.filter((tech) => {
    const regex = new RegExp(`\\b${tech.replace('+', '\\+').replace('.', '\\.')}\\b`, 'i');
    return regex.test(text);
  });
  return matched.slice(0, 6);
};

export const JobFeedPage = ({ onNavigateToProfile, onNavigateToApplications }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // Data
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [activeSkillTag, setActiveSkillTag] = useState('');

  // Candidate Data
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [applicationsMap, setApplicationsMap] = useState(new Map());
  const [candidateResumes, setCandidateResumes] = useState([]);
  const [selectedResumeFileName, setSelectedResumeFileName] = useState('');

  // Modals & Feedback
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applyCoverNote, setApplyCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const feedFileInputRef = useRef(null);
  const detailPaneRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    fetchJobs();
    if (user && user.role === 'CANDIDATE') {
      applicationApi.getMyApplications().then((res) => {
        if (res?.data && Array.isArray(res.data)) {
          setAppliedJobs(new Set(res.data.map((app) => app.jobId)));
          setApplicationsMap(new Map(res.data.map((app) => [app.jobId, app])));
        }
      }).catch((e) => console.warn('Could not load applied jobs:', e));

      savedJobApi.getSavedJobs().then((res) => {
        if (res?.data && Array.isArray(res.data)) {
          setSavedJobs(new Set(res.data.map((item) => item.job ? item.job.id : item.jobId)));
        }
      }).catch((e) => console.warn('Could not load saved jobs:', e));

      resumeApi.getMyResumes().then((res) => {
        if (res?.data && Array.isArray(res.data)) {
          setCandidateResumes(res.data);
          const defaultResume = res.data.find((r) => r.isDefault) || res.data[0];
          if (defaultResume) {
            setSelectedResumeFileName(defaultResume.fileName);
          }
        }
      }).catch((e) => console.warn('Could not load resumes:', e));

      candidateProfileApi.getProfile().then((res) => {
        if (res) {
          setCandidateProfile(res);
        }
      }).catch((e) => console.warn('Could not load candidate profile:', e));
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
        const params = new URLSearchParams(window.location.search);
        const vjk = params.get('vjk');
        const matchedJob = jobList.find((j) => String(j.id) === vjk);
        setSelectedJob(matchedJob || jobList[0]);
      } else {
        setSelectedJob(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load job listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectJob = (job) => {
    setSelectedJob(job);
    setMobileShowDetail(true);
    const url = new URL(window.location.href);
    url.searchParams.set('vjk', job.id);
    window.history.replaceState({}, '', url.toString());

    document.querySelector('.th-main-pane')?.scrollTo({ top: 0, behavior: 'smooth' });
    if (detailPaneRef.current) {
      detailPaneRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(searchQuery, searchLocation);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSearchLocation('');
    setActiveFilter('all');
    setActiveSkillTag('');
    fetchJobs('', '');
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

  const handleQuickResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const res = await resumeApi.uploadResume(file, file.name.replace(/\.[^/.]+$/, ''), false);
      if (res?.data) {
        setCandidateResumes((prev) => [res.data, ...prev]);
        setSelectedResumeFileName(res.data.fileName);
        showToast('Resume uploaded and selected!');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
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
      if (applyRes?.data) {
        setApplicationsMap((prev) => new Map(prev).set(applyModalJob.id, applyRes.data));
      }
      setApplySuccess(true);
      showToast(`Application successfully submitted to ${applyModalJob.companyName}!`);
      setTimeout(() => {
        setApplyModalJob(null);
        setApplySuccess(false);
        setApplyCoverNote('');
      }, 1800);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleShareJob = (job) => {
    const shareUrl = `${window.location.origin}/#job-${job.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Job opening link copied to clipboard');
      });
    }
  };

  const candidateSkillsList = useMemo(() => {
    return (candidateProfile?.skills || []).map((s) => s.skillName || '');
  }, [candidateProfile]);

  const computeSkillMatch = (job) => {
    const jobSkills = extractJobSkills(job);
    if (!jobSkills.length || !candidateSkillsList.length) {
      return { score: 75, matched: [], missing: jobSkills };
    }
    const candSet = new Set(candidateSkillsList.map((s) => s.toLowerCase().trim()));
    const matched = jobSkills.filter((s) => candSet.has(s.toLowerCase().trim()));
    const missing = jobSkills.filter((s) => !candSet.has(s.toLowerCase().trim()));
    const score = Math.min(100, Math.max(45, Math.round((matched.length / jobSkills.length) * 100)));
    return { score, matched, missing };
  };

  const filteredAndSortedJobs = useMemo(() => {
    let result = jobs.filter((job) => {
      if (activeFilter === 'easily-apply') {
        const isThru = !job.hiringType || job.hiringType === 'THRU_TALENTHIVE' || job.hiringType === 'HIRE_WITH_TALENTHIVE';
        if (!isThru) return false;
      } else if (activeFilter === 'direct') {
        if (job.hiringType !== 'DIRECT' && job.hiringType !== 'DIRECT_HIRING') return false;
      } else if (activeFilter === 'saved') {
        if (!savedJobs.has(job.id)) return false;
      } else if (activeFilter === 'remote') {
        const loc = (job.companyLocation || '').toLowerCase();
        const type = (job.opportunityType || '').toLowerCase();
        if (!loc.includes('remote') && !type.includes('remote')) return false;
      } else if (activeFilter === 'hybrid') {
        const loc = (job.companyLocation || '').toLowerCase();
        const type = (job.opportunityType || '').toLowerCase();
        if (!loc.includes('hybrid') && !type.includes('hybrid')) return false;
      } else if (activeFilter === 'fulltime') {
        const type = (job.opportunityType || '').toLowerCase();
        if (!type.includes('full') && !type.includes('fte')) return false;
      }

      if (activeSkillTag) {
        const skills = extractJobSkills(job);
        const hasSkill = skills.some((s) => s.toLowerCase() === activeSkillTag.toLowerCase());
        if (!hasSkill) return false;
      }

      return true;
    });

    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'openings') {
      result.sort((a, b) => (b.openings || 1) - (a.openings || 1));
    } else if (sortBy === 'company') {
      result.sort((a, b) => (a.companyName || '').localeCompare(b.companyName || ''));
    } else if (sortBy === 'match') {
      result.sort((a, b) => computeSkillMatch(b).score - computeSkillMatch(a).score);
    }

    return result;
  }, [jobs, activeFilter, activeSkillTag, sortBy, savedJobs, candidateSkillsList]);

  const isFiltersActive = searchQuery || searchLocation || activeFilter !== 'all' || activeSkillTag;

  return (
    <div className="th-page-container" style={{
      maxWidth: '1320px',
      margin: '0 auto',
      padding: '24px 20px 80px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      color: '#2d2d2d',
    }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#111827',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
          fontSize: '0.875rem',
          fontWeight: 600,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <CheckCircle2 size={17} color="#ffffff" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Notice */}
      {isAdmin && (
        <div style={{
          padding: '10px 16px',
          borderRadius: '8px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          fontSize: '0.825rem',
          color: '#475569',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={16} color="#0f172a" />
            <span><strong>Admin Exploration Mode:</strong> Browsing live candidate jobs in preview mode.</span>
          </div>
          <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: '#0f172a', color: '#fff' }}>
            PREVIEW ONLY
          </span>
        </div>
      )}

      {/* Search Header */}
      <div style={{ marginBottom: '16px' }}>
        <form onSubmit={handleSearchSubmit} style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #949494',
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          padding: '4px',
          gap: '4px',
        }}>
          {/* What Input */}
          <div style={{
            flex: '1 1 220px',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 14px',
          }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#2d2d2d' }}>What</span>
            <input
              type="text"
              placeholder="Job title, keywords, or company"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '0.925rem',
                color: '#2d2d2d',
                width: '100%',
                fontWeight: 450,
                background: 'transparent',
              }}
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => { setSearchQuery(''); fetchJobs('', searchLocation); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#767676' }}
              >
                <X size={15} />
              </button>
            ) : (
              <Search size={18} color="#767676" style={{ flexShrink: 0 }} />
            )}
          </div>

          <div style={{ width: '1px', height: '32px', background: '#d4d4d4' }} className="hide-mobile" />

          {/* Where Input */}
          <div style={{
            flex: '1 1 200px',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 14px',
          }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#2d2d2d' }}>Where</span>
            <input
              type="text"
              placeholder='City, state, or "remote"'
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '0.925rem',
                color: '#2d2d2d',
                width: '100%',
                fontWeight: 450,
                background: 'transparent',
              }}
            />
            {searchLocation ? (
              <button
                type="button"
                onClick={() => { setSearchLocation(''); fetchJobs(searchQuery, ''); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#767676' }}
              >
                <X size={15} />
              </button>
            ) : (
              <MapPin size={18} color="#767676" style={{ flexShrink: 0 }} />
            )}
          </div>

          {/* Find Jobs Button */}
          <button
            type="submit"
            style={{
              flex: '0 1 auto',
              padding: '12px 28px',
              borderRadius: '8px',
              background: '#111827',
              color: '#ffffff',
              border: 'none',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#27272a'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#111827'; }}
          >
            <span>Find jobs</span>
          </button>
        </form>

        {/* Filter Pills Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: '12px',
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {FILTER_PILLS.filter((pill) => !isAdmin || pill.id !== 'saved').map((pill) => {
              const active = activeFilter === pill.id;
              let count = null;
              if (pill.id === 'all') count = jobs.length;
              if (pill.id === 'saved' && savedJobs.size > 0) count = savedJobs.size;

              return (
                <button
                  key={pill.id}
                  onClick={() => setActiveFilter(pill.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: active ? '1px solid #111827' : '1px solid #d4d4d4',
                    background: active ? '#111827' : '#ffffff',
                    color: active ? '#ffffff' : '#2d2d2d',
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{pill.label}</span>
                  {count !== null && (
                    <span style={{
                      fontSize: '0.72rem',
                      padding: '1px 6px',
                      borderRadius: '9999px',
                      background: active ? 'rgba(255,255,255,0.25)' : '#f3f4f6',
                      color: active ? '#ffffff' : '#666',
                      fontWeight: 600,
                    }}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}

            {activeSkillTag && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '8px',
                background: '#f4f4f5',
                color: '#18181b',
                border: '1px solid #e4e4e7',
                fontSize: '0.825rem',
                fontWeight: 600,
              }}>
                <span>Skill: {activeSkillTag}</span>
                <X size={13} style={{ cursor: 'pointer' }} onClick={() => setActiveSkillTag('')} />
              </span>
            )}

            {isFiltersActive && (
              <button
                type="button"
                onClick={handleClearFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.825rem',
                  color: '#52525b',
                  cursor: 'pointer',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  padding: '4px 6px',
                }}
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Result Count and Sorting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem', color: '#595959' }}>
            <span>{filteredAndSortedJobs.length} jobs</span>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ArrowUpDown size={12} color="#595959" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 600,
                  color: '#18181b',
                  cursor: 'pointer',
                  outline: 'none',
                  fontSize: '0.825rem',
                }}
              >
                <option value="newest">Sort by: Date</option>
                <option value="match">Sort by: Relevance</option>
                <option value="openings">Sort by: Openings</option>
                <option value="company">Sort by: Company</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div style={{
          padding: '14px 18px',
          borderRadius: '8px',
          background: '#fef2f2',
          color: '#b91c1c',
          border: '1px solid #fecaca',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.85rem',
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div style={{
          minHeight: '45vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
        }}>
          <div className="spinner" style={{ width: '36px', height: '36px' }} />
          <span style={{ color: '#595959', fontSize: '0.9rem' }}>Searching job opportunities...</span>
        </div>
      ) : filteredAndSortedJobs.length === 0 ? (
        <div style={{
          background: '#fff',
          border: '1px solid #d4d4d4',
          borderRadius: '8px',
          padding: '48px 24px',
          textAlign: 'center',
          marginTop: '16px',
        }}>
          <Briefcase size={42} color="#767676" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#2d2d2d', margin: '0 0 6px 0' }}>
            No jobs match your search
          </h3>
          <p style={{ color: '#595959', fontSize: '0.875rem', maxWidth: '420px', margin: '0 auto 18px', lineHeight: 1.5 }}>
            Try checking your spelling, removing filter keywords, or searching for broader terms.
          </p>
          <button
            onClick={handleClearFilters}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              background: '#111827',
              color: '#fff',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        /* Indeed Master-Detail Split Pane Layout */
        <div className="th-job-split">
          {/* ========================================================================= */}
          {/* LEFT COLUMN: Job Card Feed (~450px width)                                */}
          {/* ========================================================================= */}
          <div className={`th-job-list ${mobileShowDetail ? 'th-mobile-hide' : ''}`}>
            {filteredAndSortedJobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              const isSaved = savedJobs.has(job.id);
              const isApplied = appliedJobs.has(job.id);
              const isEasilyApply = Boolean(
                job.postedByAdmin ||
                job.companyName?.trim()?.toLowerCase() === 'talenthive' ||
                job.hiringType === 'THRU_TALENTHIVE' ||
                job.hiringType === 'HIRE_WITH_TALENTHIVE'
              );

              return (
                <div
                  key={job.id}
                  onClick={() => handleSelectJob(job)}
                  style={{
                    background: '#ffffff',
                    border: isSelected ? '2px solid #0f172a' : '1px solid #d4d4d4',
                    borderRadius: '8px',
                    padding: '16px 20px',
                    boxShadow: isSelected ? '0 4px 14px rgba(15, 23, 42, 0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#949494';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#d4d4d4';
                    }
                  }}
                >
                  {/* Top Bar: Job Title + Bookmark */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '4px' }}>
                    <h2 style={{
                      fontSize: '1.18rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      lineHeight: 1.3,
                      margin: 0,
                      letterSpacing: '-0.01em',
                    }}>
                      {job.title}
                    </h2>

                    <button
                      onClick={(e) => handleToggleSaveJob(e, job.id)}
                      title={isSaved ? 'Saved job' : 'Save job'}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        color: isSaved ? '#0f172a' : '#767676',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isSaved ? <BookmarkCheck size={18} color="#0f172a" /> : <Bookmark size={18} />}
                    </button>
                  </div>

                  {/* Company Name (Real data, no fake ratings) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#2d2d2d' }}>
                      {job.companyName || 'TalentHive'}
                    </span>
                    <CheckCircle2 size={14} color="#15803d" />
                  </div>

                  {/* Location & Department */}
                  <div style={{ fontSize: '0.85rem', color: '#595959', marginBottom: '10px' }}>
                    {job.companyLocation || 'Remote / Flexible'} {job.department ? `• ${job.department}` : ''}
                  </div>

                  {/* Real Metadata Badges (Only show fields that exist!) */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', marginBottom: '10px' }}>
                    {/* Salary only if actually entered */}
                    {job.salary && (
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: '#2d2d2d',
                        background: '#f3f4f6',
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}>
                        {job.salary}
                      </span>
                    )}

                    {/* Job Type */}
                    {job.opportunityType && (
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        color: '#595959',
                        background: '#f3f4f6',
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}>
                        {job.opportunityType}
                      </span>
                    )}

                    {/* Openings count */}
                    {job.openings > 1 && (
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        color: '#595959',
                        background: '#f3f4f6',
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}>
                        {job.openings} Openings
                      </span>
                    )}

                    {/* Easily Apply Badge */}
                    {isEasilyApply ? (
                      <span style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        background: '#f4f4f5',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}>
                        <Zap size={11} fill="#0f172a" />
                        <span>Thru TalentHive</span>
                      </span>
                    ) : (
                      <span style={{
                        fontSize: '0.78rem',
                        fontWeight: 500,
                        color: '#595959',
                        background: '#f3f4f6',
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}>
                        Direct Apply
                      </span>
                    )}

                    {isApplied && (
                      <span style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#15803d',
                        background: '#dcfce7',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}>
                        <Check size={12} />
                        <span>Applied</span>
                      </span>
                    )}
                  </div>

                  {/* Real Description Snippet from Job Post */}
                  {job.jobDescription && (
                    <p style={{
                      margin: '0 0 10px 0',
                      fontSize: '0.84rem',
                      color: '#555',
                      lineHeight: 1.45,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {job.jobDescription}
                    </p>
                  )}

                  {/* Card Footer */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: '#767676',
                    paddingTop: '6px',
                    borderTop: '1px solid #f2f2f2',
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>Active {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'today'}</span>
                      {job.openings > 1 && (
                        <span>• Hiring {job.openings} candidates</span>
                      )}
                    </span>

                    <span style={{
                      fontWeight: 600,
                      color: '#0f172a',
                      fontSize: '0.78rem',
                    }}>
                      {isApplied ? 'Application Status' : 'View details'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: Real Job Details Reading Pane                              */}
          {/* ========================================================================= */}
          {selectedJob && (
            <div
              ref={detailPaneRef}
              className={`th-job-detail ${!mobileShowDetail ? 'th-mobile-hide' : ''}`}
              style={{
                background: '#ffffff',
                border: '1px solid #d4d4d4',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                padding: '28px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="btn btn-secondary th-mobile-only-btn"
                style={{ alignSelf: 'flex-start', padding: '7px 14px', fontSize: '0.84rem' }}
              >
                <ArrowLeft size={15} />
                <span>Back to jobs</span>
              </button>

              {/* Header Box */}
              <div style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '20px' }}>
                <h1 style={{
                  fontSize: '1.65rem',
                  fontWeight: 700,
                  color: '#111827',
                  margin: '0 0 6px 0',
                  lineHeight: 1.25,
                  letterSpacing: '-0.02em',
                }}>
                  {selectedJob.title}
                </h1>

                {/* Company & Location Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', marginBottom: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    {selectedJob.companyName || 'TalentHive'}
                  </span>
                  <CheckCircle2 size={16} color="#15803d" />
                  <span style={{ color: '#595959' }}>•</span>
                  <span style={{ color: '#595959' }}>{selectedJob.companyLocation || 'Remote / Flexible'}</span>
                </div>

                <div style={{ fontSize: '0.875rem', color: '#595959', marginBottom: '18px' }}>
                  Department: <strong>{selectedJob.department || 'General'}</strong>
                  {selectedJob.jobRole ? ` • Role: ${selectedJob.jobRole}` : ''}
                  {` • Requisition #${selectedJob.id}`}
                </div>

                {/* Action Buttons Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {isAdmin ? (
                    <span style={{ fontSize: '0.85rem', color: '#767676', fontStyle: 'italic' }}>
                      Admin View Mode
                    </span>
                  ) : appliedJobs.has(selectedJob.id) ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: '#15803d',
                        background: '#dcfce7',
                        padding: '10px 18px',
                        borderRadius: '8px',
                        border: '1px solid #bbf7d0',
                      }}>
                        <Check size={16} />
                        <span>Applied on {applicationsMap.get(selectedJob.id)?.appliedAt ? new Date(applicationsMap.get(selectedJob.id).appliedAt).toLocaleDateString() : 'TalentHive'}</span>
                      </span>

                      {onNavigateToApplications && (
                        <button
                          onClick={onNavigateToApplications}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #d4d4d4',
                            color: '#0f172a',
                            fontWeight: 700,
                            padding: '10px 16px',
                            borderRadius: '8px',
                            fontSize: '0.875rem',
                            cursor: 'pointer',
                          }}
                        >
                          View in Application Tracker &rarr;
                        </button>
                      )}
                    </div>
                  ) : (selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING') ? (
                    <button
                      onClick={() => {
                        if (selectedJob.externalApplyUrl) {
                          window.open(selectedJob.externalApplyUrl, '_blank', 'noopener,noreferrer');
                        } else {
                          showToast('Employer career portal link not specified');
                        }
                      }}
                      style={{
                        background: '#111827',
                        color: '#ffffff',
                        border: 'none',
                        padding: '12px 28px',
                        borderRadius: '8px',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span>Apply on company site</span>
                      <ExternalLink size={15} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenApplyModal(selectedJob)}
                      style={{
                        background: '#111827',
                        color: '#ffffff',
                        border: 'none',
                        padding: '12px 28px',
                        borderRadius: '8px',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <Zap size={16} fill="#ffffff" />
                      <span>Apply now</span>
                    </button>
                  )}

                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => handleToggleSaveJob(e, selectedJob.id)}
                    title={savedJobs.has(selectedJob.id) ? 'Saved' : 'Save job'}
                    style={{
                      background: savedJobs.has(selectedJob.id) ? '#f4f4f5' : '#ffffff',
                      border: '1px solid #d4d4d4',
                      padding: '10px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      color: savedJobs.has(selectedJob.id) ? '#0f172a' : '#595959',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {savedJobs.has(selectedJob.id) ? <BookmarkCheck size={20} color="#0f172a" /> : <Bookmark size={20} />}
                  </button>

                  {/* Share Button */}
                  <button
                    onClick={() => handleShareJob(selectedJob)}
                    title="Share this job"
                    style={{
                      background: '#ffffff',
                      border: '1px solid #d4d4d4',
                      padding: '10px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      color: '#595959',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Share2 size={19} />
                  </button>
                </div>
              </div>

              {/* Job Details Section (Real attributes only) */}
              <div style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '20px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 14px 0' }}>
                  Job details
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Pay - Only if actually present on the job */}
                  {selectedJob.salary && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <Briefcase size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Compensation</div>
                        <div style={{
                          display: 'inline-block',
                          background: '#f3f4f6',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          marginTop: '4px',
                          color: '#111827',
                        }}>
                          {selectedJob.salary}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Job type */}
                  {selectedJob.opportunityType && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <FileText size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Job type</div>
                        <div style={{
                          display: 'inline-block',
                          background: '#f3f4f6',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontWeight: 500,
                          fontSize: '0.85rem',
                          marginTop: '4px',
                          color: '#111827',
                        }}>
                          {selectedJob.opportunityType}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Department */}
                  {selectedJob.department && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <Building2 size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Department</div>
                        <div style={{ fontSize: '0.875rem', color: '#444', marginTop: '2px' }}>
                          {selectedJob.department}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Role / Position */}
                  {selectedJob.jobRole && selectedJob.jobRole !== selectedJob.title && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <Award size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Job Role</div>
                        <div style={{ fontSize: '0.875rem', color: '#444', marginTop: '2px' }}>
                          {selectedJob.jobRole}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Location */}
                  {selectedJob.companyLocation && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <MapPin size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Location</div>
                        <div style={{ fontSize: '0.875rem', color: '#444', marginTop: '2px' }}>
                          {selectedJob.companyLocation}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Positions Available */}
                  {selectedJob.openings && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <Users size={18} color="#595959" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#111827' }}>Open Positions</div>
                        <div style={{ fontSize: '0.875rem', color: '#444', marginTop: '2px' }}>
                          {selectedJob.openings} {selectedJob.openings === 1 ? 'Opening' : 'Openings'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Profile Match Section (Real candidate skills vs real job keywords) */}
              {user?.role === 'CANDIDATE' && (() => {
                const match = computeSkillMatch(selectedJob);
                const skills = extractJobSkills(selectedJob);
                if (!skills.length) return null;

                return (
                  <div style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '20px' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 10px 0' }}>
                      Profile match
                    </h3>
                    <div style={{
                      padding: '14px 18px',
                      borderRadius: '8px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      marginBottom: '14px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.925rem', color: '#0f172a' }}>
                          {match.score}% match with your candidate profile
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 700 }}>
                          {match.matched.length} of {skills.length} matched
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {skills.map((s) => {
                          const isMatched = match.matched.includes(s);
                          return (
                            <span key={s} style={{
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: isMatched ? '#dcfce7' : '#f1f5f9',
                              color: isMatched ? '#15803d' : '#475569',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}>
                              {isMatched ? <Check size={11} /> : null}
                              <span>{s}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Full Job Description Section (Exact raw text written by employer) */}
              <div style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '24px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', margin: '0 0 14px 0' }}>
                  Full job description
                </h3>

                <div style={{
                  fontSize: '0.925rem',
                  color: '#2d2d2d',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}>
                  {selectedJob.jobDescription || 'No description provided for this opening.'}
                </div>
              </div>

              {/* Requisition Activity */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '16px 20px',
              }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 10px 0', color: '#111827' }}>
                  Requisition Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: '#595959' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={16} color="#0f172a" />
                    <span>Hiring {selectedJob.openings || 1} candidates for this role</span>
                  </div>
                  {selectedJob.createdAt && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={16} color="#0f172a" />
                      <span>Posted on {new Date(selectedJob.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={16} color="#0f172a" />
                    <span>
                      {selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING'
                        ? 'Direct application to employer site'
                        : '1-Click application processed on TalentHive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Sticky Application CTA */}
              <div style={{
                paddingTop: '16px',
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <button
                  type="button"
                  onClick={() => handleShareJob(selectedJob)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#52525b',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Share this job opening
                </button>

                {!isAdmin && !appliedJobs.has(selectedJob.id) && (
                  <button
                    onClick={() => {
                      if (selectedJob.hiringType === 'DIRECT' || selectedJob.hiringType === 'DIRECT_HIRING') {
                        if (selectedJob.externalApplyUrl) {
                          window.open(selectedJob.externalApplyUrl, '_blank', 'noopener,noreferrer');
                        } else {
                          showToast('Employer career portal link not specified');
                        }
                      } else {
                        handleOpenApplyModal(selectedJob);
                      }
                    }}
                    style={{
                      background: '#111827',
                      color: '#ffffff',
                      border: 'none',
                      padding: '10px 24px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Apply now</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 1-Click Application Modal */}
      {!isAdmin && applyModalJob && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(3px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }} onClick={() => setApplyModalJob(null)}>
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              padding: '28px',
              background: '#fff',
              boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
              borderRadius: '12px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {applySuccess ? (
              <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                <CheckCircle2 size={48} color="#15803d" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#2d2d2d', marginBottom: '6px' }}>
                  Application Submitted!
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#595959' }}>
                  Your profile and resume were forwarded to {applyModalJob.companyName}.
                </p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#2d2d2d' }}>
                      {applyModalJob.companyName}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#595959', marginTop: '2px' }}>
                      Applying for: <strong>{applyModalJob.title}</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => setApplyModalJob(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <X size={18} color="#767676" />
                  </button>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  marginBottom: '16px',
                  fontSize: '0.85rem',
                }}>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>{user?.firstName} {user?.lastName}</span>
                  <span style={{ color: '#64748b' }}> • {user?.email}</span>
                </div>

                {/* Resume Selector */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px', color: '#2d2d2d' }}>
                    Select Attached Resume
                  </label>
                  {candidateResumes.length === 0 ? (
                    <div style={{ padding: '16px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '8px' }}>
                        No resume uploaded yet.
                      </div>
                      <button
                        type="button"
                        onClick={() => feedFileInputRef.current?.click()}
                        style={{
                          padding: '6px 16px',
                          borderRadius: '6px',
                          border: '1px solid #111827',
                          background: '#fff',
                          color: '#111827',
                          fontWeight: 600,
                          fontSize: '0.825rem',
                          cursor: 'pointer',
                        }}
                      >
                        Upload Resume (.pdf)
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {candidateResumes.map((res) => (
                        <label
                          key={res.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            border: selectedResumeFileName === res.fileName ? '2px solid #111827' : '1px solid #d4d4d4',
                            background: selectedResumeFileName === res.fileName ? '#f8fafc' : '#ffffff',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              type="radio"
                              name="selectedResume"
                              checked={selectedResumeFileName === res.fileName}
                              onChange={() => setSelectedResumeFileName(res.fileName)}
                            />
                            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#2d2d2d' }}>{res.title || res.fileName}</span>
                          </div>
                          {res.isDefault && (
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: '#111827', color: '#ffffff' }}>
                              DEFAULT
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  )}

                  <input
                    type="file"
                    ref={feedFileInputRef}
                    accept=".pdf,.doc,.docx"
                    onChange={handleQuickResumeUpload}
                    style={{ display: 'none' }}
                  />
                  <div style={{ marginTop: '6px', textAlign: 'right' }}>
                    <button
                      type="button"
                      disabled={uploadingResume}
                      onClick={() => feedFileInputRef.current?.click()}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#111827',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {uploadingResume ? 'Uploading...' : '+ Upload different resume (.pdf)'}
                    </button>
                  </div>
                </div>

                {/* Optional Note */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px', color: '#2d2d2d' }}>
                    Quick note to recruiter (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief highlights or salary expectations..."
                    value={applyCoverNote}
                    onChange={(e) => setApplyCoverNote(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #d4d4d4',
                      fontSize: '0.85rem',
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setApplyModalJob(null)}
                    style={{
                      padding: '9px 18px',
                      borderRadius: '8px',
                      border: '1px solid #d4d4d4',
                      background: '#fff',
                      color: '#595959',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={applying}
                    onClick={handleConfirmApply}
                    style={{
                      padding: '9px 22px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#111827',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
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

export default JobFeedPage;
