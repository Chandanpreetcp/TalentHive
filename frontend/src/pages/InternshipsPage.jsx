import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { learningService } from '../api/learningService';
import { resumeApi } from '../api/resumeApi';
import {
  Briefcase, Search, MapPin, Clock, CheckCircle2,
  Building2, ArrowRight, FileText, X, Check
} from 'lucide-react';

const FIELDS = [
  'All Fields',
  'Software Engineering',
  'Data & AI',
  'Design & Creative',
  'Product & Business',
  'Finance & Operations',
];

export const InternshipsPage = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'my-applications'

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState('All Fields');
  const [stipendFilter, setStipendFilter] = useState('ALL'); // 'ALL' | 'PAID' | 'UNPAID'
  const [workModeFilter, setWorkModeFilter] = useState('ALL'); // 'ALL' | 'Remote' | 'Hybrid' | 'On-site'

  // Apply Modal
  const [applyingInternship, setApplyingInternship] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = () => {
    const list = learningService.getInternships();
    setInternships(list);
    const myApps = learningService.getInternshipApplications(user?.email);
    setApplications(myApps);

    // Fetch user resumes for application modal
    if (user && resumeApi && typeof resumeApi.getMyResumes === 'function') {
      resumeApi.getMyResumes().then((res) => {
        const list = Array.isArray(res) ? res : (res?.data || []);
        if (Array.isArray(list)) {
          setResumes(list);
          if (list.length > 0) {
            setSelectedResumeId(list[0].id || list[0].fileName);
          }
        }
      }).catch(() => {
        // Fallback default
      });
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleOpenApplyModal = (internship) => {
    setApplyingInternship(internship);
    setCoverNote('');
  };

  const handleConfirmApply = (e) => {
    e.preventDefault();
    if (!applyingInternship) return;
    setSubmitting(true);

    const chosenResume = resumes.find(r => r.id === selectedResumeId || r.fileName === selectedResumeId);
    const resumeName = chosenResume?.fileName || `${user?.firstName || 'Candidate'}_Resume.pdf`;

    const result = learningService.applyForInternship(user?.email, applyingInternship.id, {
      coverNote,
      resumeFileName: resumeName,
    });

    setSubmitting(false);
    if (result.success) {
      setApplyingInternship(null);
      showToast(`Successfully applied for ${applyingInternship.title}!`);
      loadData();
    }
  };

  const appliedInternshipIds = new Set((applications || []).map(a => a.internshipId));

  // Filtered internships
  const filteredInternships = (internships || []).filter((item) => {
    if (selectedField !== 'All Fields' && item.field !== selectedField) return false;
    if (stipendFilter !== 'ALL' && item.stipendType !== stipendFilter) return false;
    if (workModeFilter !== 'ALL' && item.workMode !== workModeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchCompany = item.company.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      if (!matchTitle && !matchCompany && !matchDesc) return false;
    }
    return true;
  });

  return (
    <div className="th-page-container" style={{
      maxWidth: '1240px',
      margin: '0 auto',
      padding: '36px 32px 80px',
      width: '100%',
    }}>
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

      {/* Header Banner */}
      <div style={{
        marginBottom: '28px',
        paddingBottom: '20px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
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
              TalentHive Internships
            </span>
            <span style={{ fontSize: '0.825rem', color: '#666' }}>
              Curated student & early-career opportunities
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
            Internship Opportunities
          </h1>
          <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
            Apply for verified paid and academic internships across tech, AI, design, product, and finance.
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          maxWidth: '100%',
          gap: '4px',
          background: '#f5f5f5',
          padding: '4px',
          borderRadius: '10px',
        }}>
          <button
            onClick={() => setActiveTab('explore')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'explore' ? '#fff' : 'transparent',
              color: activeTab === 'explore' ? '#111' : '#666',
              fontWeight: activeTab === 'explore' ? 600 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'explore' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Explore Openings ({internships.length})
          </button>
          <button
            onClick={() => setActiveTab('my-applications')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'my-applications' ? '#fff' : 'transparent',
              color: activeTab === 'my-applications' ? '#111' : '#666',
              fontWeight: activeTab === 'my-applications' ? 600 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'my-applications' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            My Applications ({applications.length})
          </button>
        </div>
      </div>

      {activeTab === 'explore' && (
        <>
          {/* Discovery Filter & Search Bar */}
          <div className="th-card-pad" style={{
            background: '#fff',
            border: '1px solid #eee',
            borderRadius: '14px',
            padding: '16px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            marginBottom: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            {/* Search Input Row */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{
                flex: '1 1 220px',
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                background: '#fafafa',
                borderRadius: '8px',
                border: '1px solid #e5e5e5',
              }}>
                <Search size={16} color="#aaa" />
                <input
                  type="text"
                  placeholder="Search internships by role, company, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem', background: 'transparent' }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', padding: 0 }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Stipend Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.825rem', color: '#666', fontWeight: 500 }}>Type:</span>
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'PAID', label: 'Paid Stipend' },
                  { id: 'UNPAID', label: 'University Credit' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStipendFilter(s.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      border: stipendFilter === s.id ? '1px solid #111' : '1px solid #e5e5e5',
                      background: stipendFilter === s.id ? '#111' : '#fff',
                      color: stipendFilter === s.id ? '#fff' : '#666',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Mode Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.825rem', color: '#666', fontWeight: 500 }}>Mode:</span>
                {['ALL', 'Remote', 'Hybrid', 'On-site'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setWorkModeFilter(m)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      border: workModeFilter === m ? '1px solid #111' : '1px solid #e5e5e5',
                      background: workModeFilter === m ? '#111' : '#fff',
                      color: workModeFilter === m ? '#fff' : '#666',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {m === 'ALL' ? 'Any Mode' : m}
                  </button>
                ))}
              </div>
            </div>

            {/* Field Pills Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
              <span style={{ fontSize: '0.825rem', color: '#888', fontWeight: 500, flexShrink: 0 }}>Field:</span>
              {FIELDS.map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedField(f)}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '9999px',
                    border: selectedField === f ? '1px solid #111' : '1px solid #eee',
                    background: selectedField === f ? '#f5f5f5' : '#fff',
                    color: selectedField === f ? '#111' : '#666',
                    fontSize: '0.825rem',
                    fontWeight: selectedField === f ? 600 : 450,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Internships List (Full-Width Horizontal Row-Wise Layout) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredInternships.map((intern) => {
              const isApplied = appliedInternshipIds.has(intern.id);
              return (
                <div
                  key={intern.id}
                  className="th-card-pad"
                  style={{
                    background: '#fff',
                    border: '1px solid #eee',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '20px',
                    transition: 'border-color 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#d4d4d4';
                    e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#eee';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.03)';
                  }}
                >
                  {/* Left Column: Icon/Logo + Details */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flex: '1 1 300px', minWidth: 0 }}>
                    {/* Company Initial Badge */}
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: '#111',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '1rem',
                      flexShrink: 0,
                    }}>
                      {intern.company.charAt(0)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2px' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111' }}>
                          {intern.company}
                        </span>
                        <CheckCircle2 size={13} color="#16a34a" />
                        <span style={{ fontSize: '0.78rem', color: '#888' }}>• Track: {intern.field}</span>
                      </div>

                      <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111', margin: '0 0 6px 0', letterSpacing: '-0.01em' }}>
                        {intern.title}
                      </h2>

                      {/* Metadata row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.825rem', color: '#666', flexWrap: 'wrap', marginBottom: '8px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={13} color="#888" />
                          {intern.workMode} ({intern.location})
                        </span>
                        <span>•</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} color="#888" />
                          {intern.duration}
                        </span>
                        <span>•</span>
                        <span>{intern.openings} Openings</span>
                      </div>

                      <p style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.5, margin: '0 0 8px 0', maxWidth: '720px' }}>
                        {intern.description}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {intern.perks.map((p, i) => (
                          <span key={i} style={{
                            fontSize: '0.72rem',
                            background: '#fafafa',
                            color: '#555',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            border: '1px solid #f0f0f0',
                          }}>
                            ✓ {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Stipend Badge & Action Button */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    gap: '10px',
                    flexShrink: 0,
                    minWidth: 0,
                  }}>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      background: intern.stipendType === 'PAID' ? '#f0fdf4' : '#f5f5f5',
                      color: intern.stipendType === 'PAID' ? '#16a34a' : '#555',
                      border: `1px solid ${intern.stipendType === 'PAID' ? '#dcfce7' : '#e5e5e5'}`,
                      whiteSpace: 'nowrap',
                    }}>
                      {intern.stipendType === 'PAID' ? intern.stipendAmount : 'Unpaid (Credit)'}
                    </span>

                    <span style={{ fontSize: '0.75rem', color: '#888' }}>
                      {intern.deadline}
                    </span>

                    {isApplied ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.825rem',
                        fontWeight: 600,
                        color: '#16a34a',
                        background: '#f0fdf4',
                        padding: '7px 16px',
                        borderRadius: '8px',
                        border: '1px solid #dcfce7',
                      }}>
                        <Check size={14} />
                        <span>Applied</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenApplyModal(intern)}
                        className="btn btn-primary"
                        style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                      >
                        <span>Apply Now</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredInternships.length === 0 && (
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
            }}>
              <Briefcase size={32} color="#aaa" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#111', margin: '0 0 4px 0' }}>
                No internships found
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#777', margin: 0 }}>
                Try adjusting your search query, stipend filter, or selected field.
              </p>
            </div>
          )}
        </>
      )}

      {/* Tab: My Applications */}
      {activeTab === 'my-applications' && (
        <div className="th-card-pad" style={{
          background: '#fff',
          border: '1px solid #eee',
          borderRadius: '14px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111', margin: '0 0 4px 0' }}>
            My Submitted Internship Applications
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#777', margin: '0 0 20px 0' }}>
            Review your application submissions and track candidate review status.
          </p>

          {applications.length === 0 ? (
            <div style={{ padding: '40px 16px', textAlign: 'center', background: '#fafafa', borderRadius: '10px' }}>
              <FileText size={32} color="#aaa" style={{ margin: '0 auto 10px' }} />
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111' }}>No Applications Yet</div>
              <p style={{ fontSize: '0.85rem', color: '#666', maxWidth: '380px', margin: '4px auto 16px' }}>
                You haven't applied to any internships yet. Explore open roles and submit with your verified profile.
              </p>
              <button
                onClick={() => setActiveTab('explore')}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 18px' }}
              >
                <span>Browse Internships</span>
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr>
                    <th>Role & Company</th>
                    <th>Track</th>
                    <th>Stipend</th>
                    <th>Resume Attached</th>
                    <th>Applied Date</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#111' }}>{app.internshipTitle}</div>
                        <div style={{ fontSize: '0.8rem', color: '#888' }}>{app.company}</div>
                      </td>
                      <td style={{ color: '#555' }}>{app.field}</td>
                      <td style={{ color: '#555' }}>{app.stipendAmount}</td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FileText size={13} color="#888" />
                          {app.resumeFileName}
                        </span>
                      </td>
                      <td style={{ color: '#777', fontSize: '0.825rem' }}>
                        {new Date(app.appliedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          background: '#f0fdf4',
                          color: '#16a34a',
                          border: '1px solid #dcfce7',
                        }}>
                          {app.status || 'SUBMITTED'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Apply Modal */}
      {applyingInternship && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '540px', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#888', textTransform: 'uppercase' }}>
                  Internship Application
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '2px 0 0 0', color: '#111' }}>
                  {applyingInternship.title}
                </h3>
                <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '2px' }}>
                  {applyingInternship.company} • {applyingInternship.stipendAmount}
                </div>
              </div>

              <button onClick={() => setApplyingInternship(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleConfirmApply}>
              {/* Select Resume */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#333', marginBottom: '6px' }}>
                  Select Candidate Resume
                </label>
                {resumes.length > 0 ? (
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #d4d4d4',
                      fontSize: '0.9rem',
                      background: '#fff',
                    }}
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fileName || `Resume #${r.id}`} {r.isPrimary ? '(Primary)' : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px dashed #d4d4d4',
                    background: '#fafafa',
                    fontSize: '0.825rem',
                    color: '#666',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}>
                    <FileText size={16} color="#888" />
                    <span>Your TalentHive verified profile & credentials will be submitted automatically.</span>
                  </div>
                )}
              </div>

              {/* Cover Note */}
              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#333', marginBottom: '6px' }}>
                  Statement of Interest / Note to Recruiter (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Share a brief overview of relevant coursework, projects, or why this internship excites you..."
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #d4d4d4',
                    fontSize: '0.875rem',
                    fontFamily: 'inherit',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setApplyingInternship(null)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem', padding: '8px 16px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ fontSize: '0.85rem', padding: '8px 20px' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternshipsPage;
