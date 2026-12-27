import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { learningService } from '../api/learningService';
import { CertificateModal } from '../components/CertificateModal';
import {
  BookOpen, Award, CheckCircle2,
  Check, ArrowRight, Search, X, ChevronDown, ChevronUp, Lock
} from 'lucide-react';

const FIELDS = [
  'All Fields',
  'Software Engineering',
  'Data & AI',
  'Design & Creative',
  'Finance & Operations',
  'Product & Business',
];

export const CoursesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState({});
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'my-courses'

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState('All Fields');
  const [pricingFilter, setPricingFilter] = useState('ALL'); // 'ALL' | 'PAID' | 'FREE'

  // Expanded syllabus view
  const [expandedCourseId, setExpandedCourseId] = useState(null);

  // Certificate Modal State
  const [certificateData, setCertificateData] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = () => {
    const list = learningService.getCourses();
    setCourses(list);
    const userEnrollments = learningService.getCourseEnrollments(user?.email);
    setEnrollments(userEnrollments);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleEnroll = (courseId, courseTitle) => {
    const result = learningService.enrollInCourse(user?.email, courseId);
    if (result) {
      showToast(`Enrolled successfully in ${courseTitle}!`);
      loadData();
      setActiveTab('my-courses');
      setExpandedCourseId(courseId);
    }
  };

  const handleToggleLesson = (courseId, lessonId) => {
    const updated = learningService.toggleCourseLesson(user?.email, courseId, lessonId);
    if (updated) {
      loadData();
      if (updated.isCompleted) {
        showToast('🎉 Course Complete! 100% finished. Your verified certificate is ready to download!');
      }
    }
  };

  const handleOpenCertificate = (course, enrollment) => {
    const candidateName = user?.firstName
      ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
      : 'Aman Sharma';

    setCertificateData({
      recipientName: candidateName,
      programTitle: course.title,
      programType: 'Professional Course Certification',
      field: course.field,
      issueDate: enrollment.completedAt
        ? new Date(enrollment.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      credentialId: enrollment.certificateId || `TH-CRS-${Math.floor(100000 + Math.random() * 900000)}`,
      instructor: course.instructor,
    });
    setShowCertificateModal(true);
  };

  // Filtered courses
  const filteredCourses = courses.filter((c) => {
    if (selectedField !== 'All Fields' && c.field !== selectedField) return false;
    if (pricingFilter !== 'ALL' && c.pricingType !== pricingFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchInst = c.instructor.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchInst) return false;
    }
    return true;
  });

  const enrolledCourseIds = Object.keys(enrollments || {});
  const enrolledList = (courses || []).filter(c => enrolledCourseIds.includes(c.id));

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
              TalentHive Certifications
            </span>
            <span style={{ fontSize: '0.825rem', color: '#666' }}>
              Self-Paced Courses • On-Demand Lessons • Verifiable Credentials
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', letterSpacing: '-0.03em', color: '#111' }}>
            Courses & Certifications
          </h1>
          <p style={{ margin: 0, fontSize: '0.925rem', color: '#666', lineHeight: 1.5 }}>
            Master job-ready industry skills at your own pace with paid and free certified courses.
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
            Explore Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('my-courses')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'my-courses' ? '#fff' : 'transparent',
              color: activeTab === 'my-courses' ? '#111' : '#666',
              fontWeight: activeTab === 'my-courses' ? 600 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'my-courses' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            My Learning ({enrolledList.length})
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
                  placeholder="Search courses by topic, framework, or skill..."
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
                  { id: 'FREE', label: 'Free / Unpaid' },
                  { id: 'PAID', label: 'Paid Courses' },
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

          {/* Courses List (Full-Width Horizontal Row-Wise Layout) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredCourses.map((c) => {
              const isEnrolled = !!enrollments[c.id];
              const enrollment = enrollments[c.id];
              const isExpanded = expandedCourseId === c.id;

              return (
                <div
                  key={c.id}
                  className="th-card-pad"
                  style={{
                    background: '#fff',
                    border: '1px solid #eee',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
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
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '20px',
                  }}>
                    {/* Left Column: Icon + Course Title + Instructor + Metadata */}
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
                        <BookOpen size={20} />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#888' }}>
                            {c.field}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#ccc' }}>•</span>
                          <span style={{ fontSize: '0.78rem', color: '#666' }}>Level: {c.level}</span>
                        </div>

                        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#111', margin: '0 0 6px 0', letterSpacing: '-0.01em' }}>
                          {c.title}
                        </h2>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.825rem', color: '#666', flexWrap: 'wrap', marginBottom: '8px' }}>
                          <span>By {c.instructor}</span>
                          <span>•</span>
                          <span>{c.duration}</span>
                          <span>•</span>
                          <span>{c.lessonsCount} Interactive Lessons</span>
                        </div>

                        <p style={{ fontSize: '0.85rem', color: '#555', lineHeight: 1.5, margin: 0, maxWidth: '720px' }}>
                          {c.description}
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Price Badge + Buttons */}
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
                        background: c.pricingType === 'FREE' ? '#f0fdf4' : '#f5f5f5',
                        color: c.pricingType === 'FREE' ? '#16a34a' : '#111',
                        border: `1px solid ${c.pricingType === 'FREE' ? '#dcfce7' : '#e5e5e5'}`,
                        whiteSpace: 'nowrap',
                      }}>
                        {c.pricingType === 'FREE' ? 'Free Course' : `${c.price} Certified`}
                      </span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => setExpandedCourseId(isExpanded ? null : c.id)}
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
                          <span>{isExpanded ? 'Hide' : 'Syllabus'}</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>

                        {isEnrolled ? (
                          <button
                            onClick={() => {
                              setActiveTab('my-courses');
                              setExpandedCourseId(c.id);
                            }}
                            className="btn btn-primary"
                            style={{ fontSize: '0.825rem', padding: '7px 16px' }}
                          >
                            <span>Continue ({enrollment?.progressPercentage || 0}%)</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleEnroll(c.id, c.title)}
                            className="btn btn-primary"
                            style={{ fontSize: '0.825rem', padding: '7px 16px' }}
                          >
                            <span>{c.pricingType === 'FREE' ? 'Enroll Free' : `Enroll (${c.price})`}</span>
                            <ArrowRight size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Syllabus */}
                  {isExpanded && (
                    <div style={{
                      marginTop: '16px',
                      paddingTop: '16px',
                      borderTop: '1px solid #eee',
                      background: '#fafafa',
                      borderRadius: '10px',
                      padding: '16px 20px',
                    }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111', marginBottom: '10px' }}>
                        Curriculum Syllabus ({c.lessons.length} Modules & Assessments):
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '8px' }}>
                        {c.lessons.map((les) => (
                          <div key={les.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.8rem',
                            padding: '8px 12px',
                            background: '#fff',
                            borderRadius: '6px',
                            border: '1px solid #eee',
                          }}>
                            <span style={{ color: '#333' }}>{les.title}</span>
                            <span style={{ color: '#888', fontSize: '0.75rem' }}>{les.duration}</span>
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

      {/* Tab: My Courses & Interactive Player / Checklist */}
      {activeTab === 'my-courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {enrolledList.length === 0 ? (
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
            }}>
              <BookOpen size={36} color="#aaa" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111', margin: '0 0 4px 0' }}>
                No Enrolled Courses Yet
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#777', maxWidth: '400px', margin: '0 auto 18px', lineHeight: 1.5 }}>
                Browse our self-paced courses to learn key industry competencies and unlock completion certificates.
              </p>
              <button
                onClick={() => setActiveTab('browse')}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 20px' }}
              >
                <span>Browse All Courses</span>
              </button>
            </div>
          ) : (
            enrolledList.map((c) => {
              const enrollment = enrollments[c.id];
              const completedSet = new Set(enrollment?.completedLessons || []);
              const pct = enrollment?.progressPercentage || 0;
              const isDone = enrollment?.isCompleted;

              return (
                <div
                  key={c.id}
                  className="th-card-pad"
                  style={{
                    background: '#fff',
                    border: '1px solid #eee',
                    borderRadius: '16px',
                    padding: '28px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  }}
                >
                  {/* Top Status & Certificate Button */}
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
                          {isDone ? '✓ Certified (100%)' : `In Progress (${pct}%)`}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#777' }}>
                          Track: {c.field}
                        </span>
                      </div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                        {c.title}
                      </h2>
                      <div style={{ fontSize: '0.85rem', color: '#666' }}>
                        Instructor: {c.instructor} • {c.duration}
                      </div>
                    </div>

                    {/* Certificate Action */}
                    <div>
                      {isDone ? (
                        <button
                          onClick={() => handleOpenCertificate(c, enrollment)}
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
                          <span>Complete all lessons to unlock certificate</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 500, color: '#444' }}>
                        Lessons Completed: {completedSet.size} of {c.lessons.length}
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

                  {/* Interactive Lesson Checklist */}
                  <div className="th-card-pad" style={{ background: '#fafafa', borderRadius: '12px', padding: '20px', border: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.925rem', color: '#111' }}>
                        Interactive Course Curriculum Checklist
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#777' }}>
                        Check off each lesson as you finish video & lab assessments
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {c.lessons.map((lesson) => {
                        const isChecked = completedSet.has(lesson.id);
                        return (
                          <div
                            key={lesson.id}
                            onClick={() => handleToggleLesson(c.id, lesson.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '12px',
                              padding: '12px 16px',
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
                                  fontWeight: 500,
                                  fontSize: '0.875rem',
                                  color: isChecked ? '#111' : '#333',
                                }}>
                                  {lesson.title}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              <span style={{
                                fontSize: '0.72rem',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                background: '#f5f5f5',
                                color: '#666',
                              }}>
                                {lesson.type}
                              </span>
                              <span style={{ fontSize: '0.75rem', color: '#888' }}>
                                {lesson.duration}
                              </span>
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

export default CoursesPage;
