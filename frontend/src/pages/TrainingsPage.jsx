import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { learningService } from '../api/learningService';
import { CertificateModal } from '../components/CertificateModal';
import {
  Layers, CheckCircle2, Award,
  ArrowRight, Check, Search, ChevronDown,
  ChevronUp, Lock, X
} from 'lucide-react';

const FIELDS = [
  'All Fields',
  'Software Engineering',
  'Data & AI',
  'Cloud & Infrastructure',
  'Product & Business',
];

export const TrainingsPage = () => {
  const { user } = useAuth();
  const [trainings, setTrainings] = useState([]);
  const [enrollments, setEnrollments] = useState({});
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'my-trainings'

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState('All Fields');
  const [pricingFilter, setPricingFilter] = useState('ALL'); // 'ALL' | 'PAID' | 'FREE'

  // Expanded Curriculum view
  const [expandedTrainingId, setExpandedTrainingId] = useState(null);

  // Certificate Modal State
  const [certificateData, setCertificateData] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = () => {
    const list = learningService.getTrainings();
    setTrainings(list);
    const userEnrollments = learningService.getTrainingEnrollments(user?.email);
    setEnrollments(userEnrollments);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleEnroll = (trainingId, trainingTitle) => {
    const result = learningService.enrollInTraining(user?.email, trainingId);
    if (result) {
      showToast(`Enrolled successfully in ${trainingTitle}!`);
      loadData();
      setActiveTab('my-trainings');
      setExpandedTrainingId(trainingId);
    }
  };

  const handleToggleModule = (trainingId, moduleId) => {
    const updated = learningService.toggleTrainingModule(user?.email, trainingId, moduleId);
    if (updated) {
      loadData();
      if (updated.isCompleted) {
        showToast('🎉 Congratulations! You have completed 100% of this training cohort. Your certificate is unlocked!');
      }
    }
  };

  const handleOpenCertificate = (training, enrollment) => {
    const candidateName = user?.firstName
      ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
      : 'Aman Sharma';

    setCertificateData({
      recipientName: candidateName,
      programTitle: training.title,
      programType: 'Technical Training Cohort',
      field: training.field,
      issueDate: enrollment.completedAt
        ? new Date(enrollment.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      credentialId: enrollment.certificateId || `TH-TRN-${Math.floor(100000 + Math.random() * 900000)}`,
      instructor: training.instructor,
    });
    setShowCertificateModal(true);
  };

  // Filtered trainings
  const filteredTrainings = trainings.filter((t) => {
    if (selectedField !== 'All Fields' && t.field !== selectedField) return false;
    if (pricingFilter !== 'ALL' && t.pricingType !== pricingFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchInst = t.instructor.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchInst) return false;
    }
    return true;
  });

  const enrolledTrainingIds = Object.keys(enrollments || {});
  const enrolledList = (trainings || []).filter(t => enrolledTrainingIds.includes(t.id));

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
              TalentHive Academy
            </span>
            <span style={{ fontSize: '0.825rem', color: '#666' }}>
              Live Cohorts • Capstone Labs • Accredited Certificates
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
            Training Programs & Cohorts
          </h1>
          <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
            Accelerate your career with guided cohort bootcamps, track weekly modules, and earn verified industry certificates.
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
            onClick={() => setActiveTab('browse')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'browse' ? '#fff' : 'transparent',
              color: activeTab === 'browse' ? '#111' : '#666',
              fontWeight: activeTab === 'browse' ? 600 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'browse' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Explore Cohorts ({trainings.length})
          </button>
          <button
            onClick={() => setActiveTab('my-trainings')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'my-trainings' ? '#fff' : 'transparent',
              color: activeTab === 'my-trainings' ? '#111' : '#666',
              fontWeight: activeTab === 'my-trainings' ? 600 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'my-trainings' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            My Enrolled Programs ({enrolledList.length})
          </button>
        </div>
      </div>

      {activeTab === 'browse' && (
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
                  placeholder="Search trainings by skill, topic, or instructor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem', background: 'transparent' }}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer' }}>
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Pricing Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.825rem', color: '#666', fontWeight: 500 }}>Pricing:</span>
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'FREE', label: 'Free / Sponsored' },
                  { id: 'PAID', label: 'Paid Cohort' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPricingFilter(p.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      border: pricingFilter === p.id ? '1px solid #111' : '1px solid #e5e5e5',
                      background: pricingFilter === p.id ? '#111' : '#fff',
                      color: pricingFilter === p.id ? '#fff' : '#666',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {p.label}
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

          {/* Trainings List (Full-Width Horizontal Row-Wise Layout) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredTrainings.map((t) => {
              const isEnrolled = !!enrollments[t.id];
              const enrollment = enrollments[t.id];
              const isExpanded = expandedTrainingId === t.id;

              return (
                <div
                  key={t.id}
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
                  {/* Left Column: Icon + Details */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flex: '1 1 300px', minWidth: 0 }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: '#111',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Layers size={20} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#888' }}>
                          Track: {t.field}
                        </span>
                        <span style={{ fontSize: '0.78rem', color: '#ccc' }}>•</span>
                        <span style={{ fontSize: '0.78rem', color: '#666' }}>Level: {t.level}</span>
                      </div>

                      <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#111', margin: '0 0 6px 0', letterSpacing: '-0.01em' }}>
                        {t.title}
                      </h2>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.825rem', color: '#666', flexWrap: 'wrap', marginBottom: '8px' }}>
                        <span>Taught by <strong>{t.instructor}</strong></span>
                        <span>•</span>
                        <span>{t.durationWeeks} Weeks</span>
                        <span>•</span>
                        <span>{t.format}</span>
                      </div>

                      <p style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.5, margin: '0 0 10px 0', maxWidth: '720px' }}>
                        {t.description}
                      </p>

                      {/* Skills gained */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.75rem', color: '#888', fontWeight: 500 }}>Skills:</span>
                        {t.skillsGained.map((s, idx) => (
                          <span key={idx} style={{
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: '#fafafa',
                            color: '#444',
                            border: '1px solid #eee',
                          }}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Pricing & Action Block */}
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
                      background: t.pricingType === 'FREE' ? '#f0fdf4' : '#f5f5f5',
                      color: t.pricingType === 'FREE' ? '#16a34a' : '#111',
                      border: `1px solid ${t.pricingType === 'FREE' ? '#dcfce7' : '#e5e5e5'}`,
                      whiteSpace: 'nowrap',
                    }}>
                      {t.pricingType === 'FREE' ? 'Free Sponsor Cohort' : `${t.price} Paid Cohort`}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => setExpandedTrainingId(isExpanded ? null : t.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#666',
                          fontSize: '0.8rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '6px 8px',
                        }}
                      >
                        <span>{isExpanded ? 'Hide' : 'Curriculum'}</span>
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>

                      {isEnrolled ? (
                        <button
                          onClick={() => {
                            setActiveTab('my-trainings');
                            setExpandedTrainingId(t.id);
                          }}
                          className="btn btn-primary"
                          style={{ fontSize: '0.825rem', padding: '7px 16px' }}
                        >
                          <span>Progress ({enrollment?.progressPercentage || 0}%)</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEnroll(t.id, t.title)}
                          className="btn btn-primary"
                          style={{ fontSize: '0.825rem', padding: '7px 16px' }}
                        >
                          <span>Register & Enroll</span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Weekly Modules Preview */}
                  {isExpanded && (
                    <div style={{
                      width: '100%',
                      marginTop: '20px',
                      paddingTop: '20px',
                      borderTop: '1px solid #f0f0f0',
                      background: '#fafafa',
                      borderRadius: '12px',
                      padding: '20px',
                    }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#111', marginBottom: '12px' }}>
                        Curriculum Breakdown & Weekly Checkpoints ({t.curriculum.length} Modules):
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '12px' }}>
                        {t.curriculum.map((m) => (
                          <div key={m.id} style={{
                            padding: '12px 14px',
                            background: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #eee',
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111' }}>{m.title}</span>
                              <span style={{ fontSize: '0.75rem', color: '#888' }}>{m.hours}</span>
                            </div>
                            <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.8rem', color: '#666' }}>
                              {m.topics.map((top, idx) => (
                                <li key={idx}>{top}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Tab: My Enrolled Trainings with Progress & Certificates */}
      {activeTab === 'my-trainings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {enrolledList.length === 0 ? (
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
            }}>
              <Layers size={36} color="#aaa" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111', margin: '0 0 4px 0' }}>
                No Enrolled Trainings Yet
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#777', maxWidth: '420px', margin: '0 auto 18px', lineHeight: 1.5 }}>
                Browse our technical cohort catalog to register for live bootcamps and start building verifiable skills.
              </p>
              <button
                onClick={() => setActiveTab('browse')}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 20px' }}
              >
                <span>Browse Training Cohorts</span>
              </button>
            </div>
          ) : (
            enrolledList.map((t) => {
              const enrollment = enrollments[t.id];
              const completedSet = new Set(enrollment?.completedModules || []);
              const pct = enrollment?.progressPercentage || 0;
              const isDone = enrollment?.isCompleted;

              return (
                <div
                  key={t.id}
                  className="th-card-pad"
                  style={{
                    background: '#fff',
                    border: '1px solid #eee',
                    borderRadius: '16px',
                    padding: '28px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  }}
                >
                  {/* Top Status & Progress Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          background: isDone ? '#f0fdf4' : '#fefce8',
                          color: isDone ? '#16a34a' : '#ca8a04',
                          border: `1px solid ${isDone ? '#dcfce7' : '#fef9c3'}`,
                        }}>
                          {isDone ? '✓ Completed (100%)' : `In Progress (${pct}%)`}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#777' }}>
                          Enrolled: {enrollment?.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString() : 'Active'}
                        </span>
                      </div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                        {t.title}
                      </h2>
                      <div style={{ fontSize: '0.85rem', color: '#666' }}>
                        Instructor: {t.instructor} • Track: {t.field}
                      </div>
                    </div>

                    {/* Certificate Action Button */}
                    <div>
                      {isDone ? (
                        <button
                          onClick={() => handleOpenCertificate(t, enrollment)}
                          className="btn btn-primary"
                          style={{
                            background: '#15803d',
                            borderColor: '#15803d',
                            fontSize: '0.85rem',
                            padding: '10px 20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 2px 8px rgba(21, 128, 61, 0.25)',
                          }}
                        >
                          <Award size={16} />
                          <span>View & Download Certificate</span>
                        </button>
                      ) : (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.825rem',
                          color: '#888',
                          background: '#fafafa',
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: '1px solid #eee',
                        }}>
                          <Lock size={14} />
                          <span>Certificate unlocks at 100%</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Progress Bar */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 500, color: '#444' }}>
                        Cohort Milestone Progress: {completedSet.size} of {t.curriculum.length} modules completed
                      </span>
                      <span style={{ fontWeight: 700, color: isDone ? '#16a34a' : '#111' }}>
                        {pct}%
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: isDone ? '#16a34a' : '#111',
                        transition: 'width 0.3s ease',
                      }} />
                    </div>
                  </div>

                  {/* Interactive Modules Checklist */}
                  <div className="th-card-pad" style={{ background: '#fafafa', borderRadius: '12px', padding: '20px', border: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.925rem', color: '#111' }}>
                        Weekly Curriculum Checkpoints (Check to Mark Complete)
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#777' }}>
                        Mark each week as you finish labs & lectures
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {t.curriculum.map((mod, idx) => {
                        const isChecked = completedSet.has(mod.id);
                        return (
                          <div
                            key={mod.id}
                            onClick={() => handleToggleModule(t.id, mod.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '12px',
                              padding: '14px 18px',
                              background: '#fff',
                              borderRadius: '8px',
                              border: isChecked ? '1.5px solid #16a34a' : '1px solid #e5e5e5',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 200px', minWidth: 0 }}>
                              <div style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '6px',
                                border: isChecked ? '1px solid #16a34a' : '1.5px solid #ccc',
                                background: isChecked ? '#16a34a' : '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                flexShrink: 0,
                              }}>
                                {isChecked && <Check size={14} />}
                              </div>
                              <div>
                                <span style={{
                                  fontWeight: 600,
                                  fontSize: '0.875rem',
                                  color: isChecked ? '#111' : '#333',
                                  textDecoration: isChecked ? 'none' : 'none',
                                }}>
                                  {mod.title}
                                </span>
                                <div style={{ fontSize: '0.78rem', color: '#777', marginTop: '2px' }}>
                                  Topics: {mod.topics.join(', ')}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '0.75rem', color: '#888' }}>{mod.hours}</span>
                              <span style={{
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                color: isChecked ? '#16a34a' : '#888',
                              }}>
                                {isChecked ? 'Completed' : 'Mark Done'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Certificate Modal */}
      {showCertificateModal && certificateData && (
        <CertificateModal
          isOpen={showCertificateModal}
          onClose={() => setShowCertificateModal(false)}
          {...certificateData}
        />
      )}
    </div>
  );
};

export default TrainingsPage;
