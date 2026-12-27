import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { workforceRequirementApi } from '../api/workforceRequirementApi';
import { companyProfileApi } from '../api/companyProfileApi';
import { applicationApi } from '../api/applicationApi';
import {
  Briefcase, Plus, Edit3, Trash2, Send, CheckCircle, AlertCircle,
  Building2, Users, FileText, Calendar, ArrowLeft, Clock,
  Sparkles, X, RefreshCw, RotateCcw, Archive, Video,
  Download, ExternalLink, Eye, ShieldCheck
} from 'lucide-react';

const OPPORTUNITY_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance / Project-based',
  'Remote / Distributed'
];

const DEPARTMENT_OPTIONS = [
  'Engineering & Technology',
  'Product & Design',
  'Marketing & Growth',
  'Sales & Business Development',
  'Operations & Logistics',
  'Human Resources & Talent',
  'Finance & Legal',
  'Customer Success & Support'
];

const INITIAL_FORM = {
  title: '',
  opportunityType: 'Full-time',
  department: 'Engineering & Technology',
  jobRole: '',
  openings: 1,
  salary: '',
  jobDescription: '',
  status: 'DRAFT',
  postingTarget: 'DIRECT_CANDIDATES',
  hiringType: 'DIRECT',
  externalApplyUrl: '',
  clientCompanyName: '',
};

export const WorkforceRequirementsPage = ({ onNavigateBack, onNavigateToCompanyProfile }) => {
  const { user } = useAuth();

  const [requirements, setRequirements] = useState([]);
  const [trashRequirements, setTrashRequirements] = useState([]);
  const [companyProfile, setCompanyProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Filter & Search: 'ALL', 'DRAFT', 'POSTED', 'TRASH'
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form Modal / Drawer State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  // Feedback Messages & Deletion Confirmation
  const [notification, setNotification] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Applicant Tracking & Interview Management State
  const [viewApplicantsJob, setViewApplicantsJob] = useState(null);
  const [jobApplicants, setJobApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [scheduleInterviewModalApp, setScheduleInterviewModalApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    interviewScheduledAt: '',
    interviewType: 'VIDEO',
    meetingLink: '',
    interviewerName: '',
    interviewNotes: '',
  });

  // Offer Stage State
  const [offerModalApp, setOfferModalApp] = useState(null);
  const [offerForm, setOfferForm] = useState({
    offerSalary: '',
    offerCurrency: 'INR',
    offerJoiningDate: '',
    offerLetterUrl: '',
    offerNotes: '',
  });

  // Internal Notes State
  const [internalNotesModalApp, setInternalNotesModalApp] = useState(null);
  const [internalNotesText, setInternalNotesText] = useState('');

  const handleOpenOfferModal = (app) => {
    setOfferModalApp(app);
    const inTwoWeeks = new Date();
    inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
    setOfferForm({
      offerSalary: app.expectedSalary ? app.expectedSalary : 2200000,
      offerCurrency: app.expectedSalaryCurrency || 'INR',
      offerJoiningDate: inTwoWeeks.toISOString().slice(0, 10),
      offerLetterUrl: '',
      offerNotes: `We are pleased to extend this offer for the ${viewApplicantsJob?.title || 'position'}.`,
    });
  };

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    if (!offerModalApp) return;
    try {
      await applicationApi.extendOffer(offerModalApp.id, {
        offerSalary: parseInt(offerForm.offerSalary, 10),
        offerCurrency: offerForm.offerCurrency,
        offerJoiningDate: offerForm.offerJoiningDate,
        offerLetterUrl: offerForm.offerLetterUrl.trim() || null,
        offerNotes: offerForm.offerNotes.trim() || null,
      });
      showNotification('success', 'Job offer extended to candidate successfully!');
      setOfferModalApp(null);
      if (viewApplicantsJob) {
        const res = await applicationApi.getEmployerApplications(viewApplicantsJob.id);
        setJobApplicants(res?.data || []);
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to extend job offer');
    }
  };

  const handleOpenInternalNotes = (app) => {
    setInternalNotesModalApp(app);
    setInternalNotesText(app.internalNotes || '');
  };

  const handleSaveInternalNotes = async () => {
    if (!internalNotesModalApp) return;
    try {
      await applicationApi.updateStatus(
        internalNotesModalApp.id,
        internalNotesModalApp.status,
        internalNotesModalApp.employerFeedback || '',
        internalNotesText.trim()
      );
      showNotification('success', 'Internal notes saved successfully');
      setInternalNotesModalApp(null);
      if (viewApplicantsJob) {
        const res = await applicationApi.getEmployerApplications(viewApplicantsJob.id);
        setJobApplicants(res?.data || []);
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to save internal notes');
    }
  };

  const openApplicantsModal = async (job) => {
    setViewApplicantsJob(job);
    setLoadingApplicants(true);
    try {
      const res = await applicationApi.getEmployerApplications(job.id);
      setJobApplicants(res?.data || []);
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to load applicants');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleUpdateApplicantStatus = async (appId, newStatus, feedback = '') => {
    try {
      await applicationApi.updateStatus(appId, newStatus, feedback);
      showNotification('success', `Applicant status updated to ${newStatus.replace(/_/g, ' ')}`);
      if (viewApplicantsJob) {
        const res = await applicationApi.getEmployerApplications(viewApplicantsJob.id);
        setJobApplicants(res?.data || []);
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to update applicant status');
    }
  };

  const handleOpenScheduleModal = (app) => {
    setScheduleInterviewModalApp(app);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(11, 0, 0, 0);
    setInterviewForm({
      interviewScheduledAt: tomorrow.toISOString().slice(0, 16),
      interviewType: 'VIDEO',
      meetingLink: 'https://meet.google.com/xyz-thiv-rec',
      interviewerName: user ? `${user.firstName} ${user.lastName}` : '',
      interviewNotes: 'Discussion regarding technical background, experience, and team fit.',
    });
  };

  const handleSubmitInterview = async (e) => {
    e.preventDefault();
    if (!scheduleInterviewModalApp) return;
    try {
      const payload = {
        interviewScheduledAt: new Date(interviewForm.interviewScheduledAt).toISOString(),
        interviewType: interviewForm.interviewType,
        meetingLink: interviewForm.meetingLink.trim() || null,
        interviewerName: interviewForm.interviewerName.trim() || null,
        interviewNotes: interviewForm.interviewNotes.trim() || null,
      };
      await applicationApi.scheduleInterview(scheduleInterviewModalApp.id, payload);
      showNotification('success', 'Interview request sent to candidate successfully!');
      setScheduleInterviewModalApp(null);
      if (viewApplicantsJob) {
        const res = await applicationApi.getEmployerApplications(viewApplicantsJob.id);
        setJobApplicants(res?.data || []);
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to schedule interview');
    }
  };

  useEffect(() => {
    loadCompanyAndRequirements();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const loadCompanyAndRequirements = async () => {
    setLoading(true);
    setProfileLoading(true);

    try {
      // 1. Fetch Company Profile
      try {
        const profRes = await companyProfileApi.getProfile();
        if (profRes && profRes.success && profRes.data) {
          setCompanyProfile(profRes.data);
        } else {
          setCompanyProfile(null);
        }
      } catch (err) {
        console.warn('Company profile check notice:', err);
        setCompanyProfile(null);
      } finally {
        setProfileLoading(false);
      }

      // 2. Fetch Active Requirements and Soft-Deleted Trash Requirements in parallel
      const [activeRes, trashRes] = await Promise.all([
        workforceRequirementApi.getRequirements(),
        workforceRequirementApi.getTrashRequirements().catch(() => ({ success: true, data: [] }))
      ]);

      if (activeRes && activeRes.success && Array.isArray(activeRes.data)) {
        setRequirements(activeRes.data);
      } else {
        setRequirements([]);
      }

      if (trashRes && trashRes.success && Array.isArray(trashRes.data)) {
        setTrashRequirements(trashRes.data);
      } else {
        setTrashRequirements([]);
      }
    } catch (err) {
      console.error('Error fetching workforce requirements:', err);
      showNotification('error', err.response?.data?.message || 'Failed to load workforce requirements.');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingRequirement(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (req) => {
    setEditingRequirement(req);
    const target = req.postingTarget || (req.hiringType === 'DIRECT' || req.hiringType === 'DIRECT_HIRING' ? 'DIRECT_CANDIDATES' : 'FOR_TALENTHIVE');
    setFormData({
      title: req.title || '',
      opportunityType: req.opportunityType || 'Full-time',
      department: req.department || 'Engineering & Technology',
      jobRole: req.jobRole || '',
      openings: req.openings || 1,
      salary: req.salary || '',
      jobDescription: req.jobDescription || '',
      status: req.status || 'DRAFT',
      postingTarget: target,
      hiringType: target === 'DIRECT_CANDIDATES' ? 'DIRECT' : 'THRU_TALENTHIVE',
      externalApplyUrl: req.externalApplyUrl || '',
      clientCompanyName: req.clientCompanyName || ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title?.trim()) {
      errors.title = 'Requirement title is required';
    } else if (formData.title.length > 200) {
      errors.title = 'Title must be 200 characters or less';
    }

    if (!formData.opportunityType?.trim()) {
      errors.opportunityType = 'Opportunity type is required';
    }

    if (!formData.department?.trim()) {
      errors.department = 'Department is required';
    }

    // If jobRole is empty, default to title for convenience
    if (!formData.jobRole?.trim()) {
      if (formData.title?.trim()) {
        formData.jobRole = formData.title.trim();
      } else {
        errors.jobRole = 'Job role / position is required';
      }
    }

    const openingsNum = parseInt(formData.openings, 10);
    if (isNaN(openingsNum) || openingsNum < 1) {
      errors.openings = 'At least 1 opening is required';
    }

    if (!formData.jobDescription?.trim()) {
      errors.jobDescription = 'Job description is required';
    }

    if (user?.role !== 'ADMIN' && formData.postingTarget !== 'FOR_TALENTHIVE' && (formData.hiringType === 'DIRECT' || formData.hiringType === 'DIRECT_HIRING') && !formData.externalApplyUrl?.trim()) {
      errors.externalApplyUrl = 'External application URL is required for Direct Hiring';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (targetStatus) => {
    // 1. Validate form
    if (!validateForm()) {
      const errorMsg = formErrors.title || formErrors.jobRole || formErrors.jobDescription || formErrors.externalApplyUrl || 'Please fill in all required fields highlighted in red.';
      showNotification('error', errorMsg);
      return;
    }

    // 2. Ensure company profile exists (or auto-provision basic profile so posting is never blocked)
    if (!companyProfile) {
      try {
        const isAdmin = user?.role === 'ADMIN';
        const defaultCompany = {
          companyName: isAdmin ? 'TalentHive' : (user?.firstName ? `${user.firstName}'s Enterprise` : 'My Organization'),
          industry: isAdmin ? 'Technology & Human Capital' : 'Technology & Services',
          companySize: isAdmin ? '1000+ employees' : '11-50 employees',
          aboutUs: isAdmin ? 'Official TalentHive platform operations and verified requisitions.' : 'Innovative organization hiring top talent on TalentHive.',
          officeLocation: 'Remote',
          website: 'https://talenthive.com',
          contactEmail: user?.email || 'careers@company.com'
        };
        const createdProf = await companyProfileApi.createProfile(defaultCompany);
        if (createdProf && createdProf.data) {
          setCompanyProfile(createdProf.data);
        }
      } catch (e) {
        console.warn('Auto profile setup fallback:', e);
      }
    }

    const isAdmin = user?.role === 'ADMIN';
    setSubmitting(true);
    const target = isAdmin
      ? 'DIRECT_CANDIDATES'
      : (formData.postingTarget || 'DIRECT_CANDIDATES');

    const hiringType = isAdmin
      ? 'HIRE_WITH_TALENTHIVE'
      : (target === 'FOR_TALENTHIVE'
          ? 'THRU_TALENTHIVE'
          : ((formData.hiringType === 'DIRECT' || formData.hiringType === 'DIRECT_HIRING')
              ? 'DIRECT_HIRING'
              : 'HIRE_WITH_TALENTHIVE'));

    const payload = {
      ...formData,
      jobRole: formData.jobRole?.trim() || formData.title?.trim(),
      clientCompanyName: isAdmin ? (formData.clientCompanyName?.trim() || null) : null,
      postingTarget: target,
      hiringType: hiringType,
      externalApplyUrl: (!isAdmin && target !== 'FOR_TALENTHIVE' && (hiringType === 'DIRECT' || hiringType === 'DIRECT_HIRING'))
        ? formData.externalApplyUrl?.trim()
        : null,
      openings: parseInt(formData.openings, 10) || 1,
      status: targetStatus
    };

    try {
      if (editingRequirement) {
        const res = await workforceRequirementApi.updateRequirement(editingRequirement.id, payload);
        if (res.success) {
          showNotification(
            'success',
            targetStatus === 'POSTED'
              ? 'Requirement updated and posted successfully!'
              : 'Requirement draft updated successfully!'
          );
          setIsModalOpen(false);
          await loadCompanyAndRequirements();
        }
      } else {
        const res = await workforceRequirementApi.createRequirement(payload);
        if (res.success) {
          showNotification(
            'success',
            targetStatus === 'POSTED'
              ? 'Requirement created and posted successfully!'
              : 'Requirement saved as draft! It will remain saved on page refresh.'
          );
          setIsModalOpen(false);
          await loadCompanyAndRequirements();
        }
      }
    } catch (err) {
      console.error('Failed to save requirement:', err);
      showNotification('error', err.response?.data?.message || err.message || 'Failed to save requirement. Please check inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostDraft = async (reqId) => {
    setActionLoadingId(reqId);
    try {
      const res = await workforceRequirementApi.postRequirement(reqId);
      if (res.success) {
        showNotification('success', 'Draft requirement successfully posted!');
        await loadCompanyAndRequirements();
      }
    } catch (err) {
      console.error('Error posting requirement:', err);
      showNotification('error', err.response?.data?.message || 'Failed to post requirement.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Soft delete requirement (moves to trash)
  const handleSoftDelete = async (reqId) => {
    setActionLoadingId(reqId);
    try {
      const res = await workforceRequirementApi.deleteRequirement(reqId);
      if (res.success) {
        showNotification('success', 'Requirement soft-deleted and moved to Trash. You can restore it anytime.');
        setDeleteConfirmId(null);
        await loadCompanyAndRequirements();
      }
    } catch (err) {
      console.error('Error deleting requirement:', err);
      showNotification('error', err.response?.data?.message || 'Failed to delete requirement.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Restore soft-deleted requirement
  const handleRestore = async (reqId) => {
    setActionLoadingId(reqId);
    try {
      const res = await workforceRequirementApi.restoreRequirement(reqId);
      if (res.success) {
        showNotification('success', 'Requirement successfully restored to active list!');
        await loadCompanyAndRequirements();
      }
    } catch (err) {
      console.error('Error restoring requirement:', err);
      showNotification('error', err.response?.data?.message || 'Failed to restore requirement.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Determine active dataset based on selected tab
  const activeDataset = statusFilter === 'TRASH' ? trashRequirements : requirements;

  // Filtered requirements by search and status
  const filteredRequirements = activeDataset.filter((item) => {
    const matchesStatus =
      statusFilter === 'ALL' ||
      statusFilter === 'TRASH' ||
      item.status === statusFilter;

    const matchesSearch =
      !searchQuery.trim() ||
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.jobRole?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.department?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const totalCount = requirements.length;
  const draftCount = requirements.filter((r) => r.status === 'DRAFT').length;
  const postedCount = requirements.filter((r) => r.status === 'POSTED').length;
  const trashCount = trashRequirements.length;
  const totalOpenings = requirements.reduce((acc, curr) => acc + (curr.openings || 0), 0);

  return (
    <div
      className="th-page-container"
      style={{
        maxWidth: '1060px',
        margin: '0 auto',
        padding: '36px 20px 80px',
        width: '100%',
      }}
    >
      {/* Top Breadcrumb & Navigation */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <button
          onClick={onNavigateBack}
          className="btn btn-secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.85rem',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)'
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        {(companyProfile || user?.role === 'ADMIN') && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'var(--bg-surface)',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)',
            flexWrap: 'wrap',
            maxWidth: '100%',
          }}>
            <Building2 size={16} style={{ color: 'var(--primary-black)' }} />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary-black)' }}>
              {companyProfile?.companyName || (user?.role === 'ADMIN' ? 'TalentHive' : '')}
            </span>
            <span style={{
              fontSize: '0.72rem',
              background: 'var(--bg-surface-secondary)',
              color: 'var(--text-secondary)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 600
            }}>
              {user?.role === 'ADMIN' ? 'Platform Operator' : 'Associated Company'}
            </span>
          </div>
        )}
      </div>

      {/* Global Notification Toast */}
      {notification && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: notification.type === 'success' ? '#f0fdf4' : '#fef2f2',
          border: `1px solid ${notification.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
          color: notification.type === 'success' ? '#166534' : '#991b1b',
          fontSize: '0.9rem',
          boxShadow: 'var(--shadow-sm)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {notification.type === 'success' ? (
            <CheckCircle size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
          ) : (
            <AlertCircle size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
          )}
          <span style={{ fontWeight: 600, flex: 1 }}>{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'currentColor',
              display: 'flex',
              padding: '2px'
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Hero Header Card */}
      <div className="card-white th-card-pad" style={{
        padding: '36px 32px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, #ffffff 0%, #fafbfc 100%)',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-light)',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-secondary)',
              marginBottom: '12px'
            }}>
              <Briefcase size={13} />
              <span>Workforce Requisition Management</span>
            </div>

            <h1 style={{
              fontSize: '1.45rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              letterSpacing: '-0.025em',
              lineHeight: 1.25,
              marginBottom: '6px'
            }}>
              Workforce Requirements
            </h1>
            <p style={{
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
              maxWidth: '620px',
              lineHeight: 1.5
            }}>
              Draft new hiring requirements, save drafts securely tied to your company profile, post openings, or soft-delete records with one-click restore.
            </p>
          </div>

          <div>
            <button
              onClick={openCreateModal}
              disabled={profileLoading}
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 22px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.92rem',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.12)'
              }}
            >
              <Plus size={18} />
              <span>Create Requirement</span>
            </button>
          </div>
        </div>

        {/* Missing Company Profile Warning Banner */}
        {!profileLoading && !companyProfile && user?.role !== 'ADMIN' && (
          <div style={{
            marginTop: '24px',
            padding: '16px 20px',
            borderRadius: 'var(--radius-sm)',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Building2 size={20} style={{ color: '#b45309', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#92400e' }}>
                  Company Profile Setup Required
                </div>
                <div style={{ fontSize: '0.8rem', color: '#b45309' }}>
                  To ensure all requirements are isolated and associated with your company, please establish your company profile first.
                </div>
              </div>
            </div>

            {onNavigateToCompanyProfile && (
              <button
                onClick={onNavigateToCompanyProfile}
                className="btn btn-primary"
                style={{
                  fontSize: '0.82rem',
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                Set Up Company Profile
              </button>
            )}
          </div>
        )}

        {/* Metrics Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '16px',
          marginTop: '28px',
          paddingTop: '24px',
          borderTop: '1px solid var(--border-subtle)'
        }}>
          <div style={{
            padding: '16px',
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Active
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px', letterSpacing: '-0.02em' }}>
              {totalCount}
            </div>
          </div>

          <div style={{
            padding: '16px',
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Saved Drafts
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#d97706', marginTop: '4px', letterSpacing: '-0.02em' }}>
              {draftCount}
            </div>
          </div>

          <div style={{
            padding: '16px',
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Posted Openings
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#059669', marginTop: '4px', letterSpacing: '-0.02em' }}>
              {postedCount}
            </div>
          </div>

          <div style={{
            padding: '16px',
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Soft Deleted (Trash)
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#475569', marginTop: '4px', letterSpacing: '-0.02em' }}>
              {trashCount}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '20px'
      }}>
        {/* Status Filter Tabs (Includes Trash / Soft-Deleted) */}
        <div style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          maxWidth: '100%',
          gap: '4px',
          background: 'var(--bg-surface)',
          padding: '4px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          {[
            { id: 'ALL', label: `All Active (${totalCount})` },
            { id: 'DRAFT', label: `Drafts (${draftCount})` },
            { id: 'POSTED', label: `Posted (${postedCount})` },
            { id: 'TRASH', label: `Trash / Soft-Deleted (${trashCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setDeleteConfirmId(null);
              }}
              style={{
                padding: '6px 16px',
                borderRadius: 'var(--radius-xs)',
                border: 'none',
                background: statusFilter === tab.id ? 'var(--primary-black)' : 'transparent',
                color: statusFilter === tab.id ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 220px', maxWidth: '100%', justifyContent: 'flex-end' }}>
          <input
            type="text"
            placeholder="Search by title, role or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-light)',
              background: 'var(--bg-surface)',
              fontSize: '0.85rem',
              width: '100%',
              maxWidth: '260px',
              minWidth: 0,
              outline: 'none',
              boxShadow: 'var(--shadow-sm)'
            }}
          />
          <button
            onClick={loadCompanyAndRequirements}
            title="Refresh list"
            className="btn btn-secondary"
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <RefreshCw size={14} className={loading ? 'spinner' : ''} />
          </button>
        </div>
      </div>

      {/* Requirements List / Content */}
      {loading ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-light)'
        }}>
          <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto 16px' }} />
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading workforce requirements...</div>
        </div>
      ) : filteredRequirements.length === 0 ? (
        <div className="card-white" style={{
          padding: '60px 24px',
          textAlign: 'center',
          border: '1px dashed var(--border-strong)',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            color: 'var(--text-muted)'
          }}>
            {statusFilter === 'TRASH' ? <Archive size={28} /> : <FileText size={30} />}
          </div>

          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
            {statusFilter === 'TRASH'
              ? 'Trash is empty'
              : statusFilter === 'ALL'
              ? 'No workforce requirements yet'
              : statusFilter === 'DRAFT'
              ? 'No drafts found'
              : 'No posted requirements'}
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 24px' }}>
            {statusFilter === 'TRASH'
              ? 'Any requirements you soft-delete will be safely preserved here and can be restored at any time.'
              : statusFilter === 'ALL'
              ? 'Start by drafting your first workforce requirement. It will be saved securely under your company profile.'
              : `You do not have any requirements matching the current filter "${statusFilter}".`}
          </p>

          {statusFilter !== 'TRASH' && (
            <button
              onClick={openCreateModal}
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.88rem',
                fontWeight: 700
              }}
            >
              <Plus size={16} />
              <span>Create Requirement Now</span>
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredRequirements.map((req) => (
            <div
              key={req.id}
              className="card-white th-card-pad"
              style={{
                padding: '24px 28px',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transition: 'var(--transition)',
                boxShadow: 'var(--shadow-sm)',
                opacity: req.deleted ? 0.88 : 1
              }}
            >
              {/* Header row with badges and actions */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    {/* Status Badge */}
                    {req.deleted ? (
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        background: '#fee2e2',
                        color: '#991b1b',
                        border: '1px solid #fecaca'
                      }}>
                        ● Soft-Deleted
                      </span>
                    ) : (
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        background: req.status === 'POSTED' ? '#dcfce7' : '#fef3c7',
                        color: req.status === 'POSTED' ? '#15803d' : '#b45309',
                        border: `1px solid ${req.status === 'POSTED' ? '#86efac' : '#fde68a'}`
                      }}>
                        {req.status === 'POSTED' ? '● Posted' : '○ Draft'}
                      </span>
                    )}

                    {/* Opportunity Type */}
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: 'var(--bg-canvas)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-light)'
                    }}>
                      {req.opportunityType}
                    </span>

                    {/* Salary (if specified) */}
                    {req.salary && (
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background: 'var(--bg-canvas)',
                        color: 'var(--primary-black)',
                        border: '1px solid var(--border-light)'
                      }}>
                        {req.salary}
                      </span>
                    )}

                    {/* Department */}
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: 'var(--bg-canvas)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-light)'
                    }}>
                      {req.department}
                    </span>

                    {/* Openings */}
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: 'var(--bg-canvas)',
                      color: 'var(--primary-black)',
                      border: '1px solid var(--border-light)'
                    }}>
                      {req.openings} {req.openings === 1 ? 'Opening' : 'Openings'}
                    </span>

                    {/* Posting Target Badge */}
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      background: req.postingTarget === 'FOR_TALENTHIVE' ? '#f5f3ff' : '#eff6ff',
                      color: req.postingTarget === 'FOR_TALENTHIVE' ? '#6d28d9' : '#1d4ed8',
                      border: '1px solid var(--border-light)'
                    }}>
                      {req.postingTarget === 'FOR_TALENTHIVE' ? '⚡ Thru TalentHive (Talent Team)' : '👥 Direct (Candidate Feed)'}
                    </span>

                    {/* Application Mode Badge */}
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: req.postingTarget === 'FOR_TALENTHIVE' ? '#faf5ff' : '#f8fafc',
                      color: req.postingTarget === 'FOR_TALENTHIVE' ? '#7e22ce' : '#334155',
                      border: '1px solid var(--border-light)'
                    }}>
                      {req.postingTarget === 'FOR_TALENTHIVE' ? 'Apply on TalentHive' : 'Apply on Employer Site'}
                    </span>
                  </div>

                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: 'var(--primary-black)',
                    letterSpacing: '-0.02em',
                    marginBottom: '4px',
                    textDecoration: req.deleted ? 'line-through' : 'none'
                  }}>
                    {req.title}
                  </h3>

                  <div style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    marginBottom: '10px'
                  }}>
                    Role: <span style={{ color: 'var(--primary-black)' }}>{req.jobRole}</span>
                  </div>
                </div>

                {/* Card Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {req.deleted ? (
                    /* Restore Button for Soft-Deleted items */
                    <button
                      onClick={() => handleRestore(req.id)}
                      disabled={actionLoadingId === req.id}
                      className="btn btn-primary"
                      style={{
                        padding: '6px 16px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        borderRadius: 'var(--radius-full)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      title="Restore requirement to active list"
                    >
                      <RotateCcw size={13} />
                      <span>Restore</span>
                    </button>
                  ) : (
                    /* Active Actions */
                    <>
                      {req.status === 'DRAFT' && (
                        <button
                          onClick={() => handlePostDraft(req.id)}
                          disabled={actionLoadingId === req.id}
                          className="btn btn-primary"
                          style={{
                            padding: '6px 14px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            borderRadius: 'var(--radius-full)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                          title="Publish and post this draft"
                        >
                          <Send size={13} />
                          <span>Post Now</span>
                        </button>
                      )}

                      {req.status === 'POSTED' && (
                        <button
                          onClick={() => openApplicantsModal(req)}
                          className="btn btn-secondary"
                          style={{
                            padding: '6px 14px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            borderRadius: 'var(--radius-full)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                          title="View & review applicants for this position"
                        >
                          <Users size={13} />
                          <span>Applicants</span>
                        </button>
                      )}

                      <button
                        onClick={() => openEditModal(req)}
                        disabled={actionLoadingId === req.id}
                        className="btn btn-secondary"
                        style={{
                          padding: '6px 14px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          borderRadius: 'var(--radius-full)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                        title="Edit requirement details"
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>

                      {deleteConfirmId === req.id ? (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'var(--bg-canvas)',
                          padding: '3px 6px',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border-strong)'
                        }}>
                          <button
                            onClick={() => handleSoftDelete(req.id)}
                            disabled={actionLoadingId === req.id}
                            style={{
                              padding: '5px 12px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              borderRadius: 'var(--radius-full)',
                              background: 'var(--accent-red)',
                              color: '#ffffff',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                            title="Soft delete (recoverable from Trash)"
                          >
                            Soft Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            style={{
                              padding: '5px 10px',
                              fontSize: '0.76rem',
                              borderRadius: 'var(--radius-full)',
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              color: 'var(--text-secondary)'
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(req.id)}
                          disabled={actionLoadingId === req.id}
                          className="icon-btn"
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: 'var(--radius-full)',
                            color: 'var(--text-muted)'
                          }}
                          title="Soft delete (move to Trash)"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Description Snippet */}
              <div style={{
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                background: 'var(--bg-canvas)',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                whiteSpace: 'pre-wrap'
              }}>
                {req.jobDescription}
              </div>

              {/* Footer Meta: Timestamps */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
                paddingTop: '8px',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={13} />
                  <span>
                    {req.deleted ? (
                      <span style={{ color: '#b91c1c' }}>
                        Soft-deleted on {req.deletedAt ? new Date(req.deletedAt).toLocaleString() : 'Recently'}
                      </span>
                    ) : (
                      <>
                        Last updated:{' '}
                        {req.updatedAt ? new Date(req.updatedAt).toLocaleString() : 'Recently'}
                      </>
                    )}
                  </span>
                </div>

                {req.postedAt && !req.deleted && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#047857', fontWeight: 600 }}>
                    <CheckCircle size={13} />
                    <span>Posted on {new Date(req.postedAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE & EDIT FORM MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10, 13, 20, 0.65)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '680px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-modal)',
            border: '1px solid var(--border-light)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '24px 28px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div>
                <div style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--text-muted)',
                  marginBottom: '4px'
                }}>
                  {editingRequirement ? 'Edit Workforce Requirement' : 'New Workforce Requirement'}
                </div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>
                  {editingRequirement ? 'Update Requirement Details' : 'Create Requirement Draft'}
                </h2>
              </div>

              <button
                onClick={() => !submitting && setIsModalOpen(false)}
                className="icon-btn"
                style={{ width: '36px', height: '36px', borderRadius: '50%' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form Fields */}
            <div style={{
              padding: '24px 28px',
              overflowY: 'auto',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              {/* Field 1: Requirement Title */}
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                  Requirement Title <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Full Stack Java/React Engineer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${formErrors.title ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                    fontSize: '0.9rem',
                    outline: 'none',
                    background: 'var(--bg-canvas)'
                  }}
                />
                {formErrors.title && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                    {formErrors.title}
                  </span>
                )}
              </div>

              {/* Field 2 & 3: Opportunity Type & Department (2-Column Grid) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                    Opportunity Type <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <select
                    value={formData.opportunityType}
                    onChange={(e) => setFormData({ ...formData, opportunityType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${formErrors.opportunityType ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                      fontSize: '0.9rem',
                      outline: 'none',
                      background: 'var(--bg-canvas)',
                      cursor: 'pointer'
                    }}
                  >
                    {OPPORTUNITY_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  {formErrors.opportunityType && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                      {formErrors.opportunityType}
                    </span>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                    Department <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${formErrors.department ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                      fontSize: '0.9rem',
                      outline: 'none',
                      background: 'var(--bg-canvas)',
                      cursor: 'pointer'
                    }}
                  >
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  {formErrors.department && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                      {formErrors.department}
                    </span>
                  )}
                </div>
              </div>

              {/* Field 4 & 5: Job Role / Position & Number of Openings (2-Column Grid) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                    Job Role / Position <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Lead Backend Engineer"
                    value={formData.jobRole}
                    onChange={(e) => setFormData({ ...formData, jobRole: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${formErrors.jobRole ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                      fontSize: '0.9rem',
                      outline: 'none',
                      background: 'var(--bg-canvas)'
                    }}
                  />
                  {formErrors.jobRole && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                      {formErrors.jobRole}
                    </span>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                    Openings <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.openings}
                    onChange={(e) => setFormData({ ...formData, openings: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${formErrors.openings ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                      fontSize: '0.9rem',
                      outline: 'none',
                      background: 'var(--bg-canvas)'
                    }}
                  />
                  {formErrors.openings && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                      {formErrors.openings}
                    </span>
                  )}
                </div>
              </div>

              {/* Field 6: Salary / Compensation (Optional) */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '4px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    Salary / Compensation <span style={{ color: 'var(--text-muted)', fontWeight: 450 }}>(Optional)</span>
                  </label>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    e.g. ₹18,00,000 - ₹25,00,000/year or Competitive
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. ₹18,00,000 - ₹25,00,000/year, ₹50,000/month, or Competitive"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-strong)',
                    fontSize: '0.9rem',
                    outline: 'none',
                    background: 'var(--bg-canvas)'
                  }}
                />
              </div>

              {/* Application & Hiring Method: Admin posts directly for TalentHive, Employers choose between Thru TalentHive vs Direct */}
              {user?.role === 'ADMIN' ? (
                <>
                <div style={{
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1.5px solid var(--primary-black)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'var(--primary-black)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}>
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                        Official TalentHive Managed Requirement
                      </span>
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--primary-black)',
                        color: '#ffffff',
                      }}>
                        Direct on Platform
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      As an Administrator, requirements are published directly as official TalentHive openings. Candidates apply natively through TalentHive with their profile and resume, and applications are tracked and reviewed directly on the platform.
                    </div>
                  </div>
                </div>

                {user?.role === 'ADMIN' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
                      Client Company Name <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>(Optional - for employer fulfillment)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Stripe, Acme Corp (leave blank if internal TalentHive opening)"
                      value={formData.clientCompanyName || ''}
                      onChange={(e) => setFormData({ ...formData, clientCompanyName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1.5px solid var(--border-strong)',
                        fontSize: '0.9rem',
                        outline: 'none',
                        background: 'var(--bg-canvas)'
                      }}
                    />
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '4px', display: 'block' }}>
                      If specified, candidates will see <strong>“Hiring via TalentHive for [Client Name]”</strong> on the candidate feed.
                    </span>
                  </div>
                )}
                </>
              ) : (
                <>
                  {/* Employer 2-Option Posting Destination Selector */}
                  <div>
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        Choose Hiring & Posting Option <span style={{ color: 'var(--accent-red)' }}>*</span>
                      </label>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Select how this opening will be published and where candidates will apply.
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '14px', marginBottom: '14px' }}>
                      {[
                        {
                          id: 'DIRECT_CANDIDATES',
                          title: '1. Direct Hiring (To Candidates)',
                          subtitle: 'Post directly to Candidate Job Feed',
                          badge: '👥 Public Job Feed',
                          badgeBg: '#eff6ff',
                          badgeColor: '#1d4ed8',
                          cta: '“Apply on employer site”',
                          bullets: [
                            'Published directly to candidate search feeds under your company name',
                            'Candidates apply directly on your external careers website or ATS',
                            'Your internal team owns and manages the hiring process',
                          ]
                        },
                        {
                          id: 'FOR_TALENTHIVE',
                          title: '2. Hire Thru TalentHive (To TalentHive)',
                          subtitle: 'TalentHive Managed Recruitment',
                          badge: '⚡ TalentHive Managed',
                          badgeBg: '#f5f3ff',
                          badgeColor: '#6d28d9',
                          cta: '“Apply on TalentHive” (1-Click)',
                          bullets: [
                            'Submitted directly to TalentHive talent operations in Admin Queue',
                            'TalentHive verifies the position and assists with sourcing & screening',
                            'Candidates apply natively on TalentHive with verified profile & resume',
                          ]
                        },
                      ].map((m) => {
                        const isSelected = (formData.postingTarget === m.id) ||
                          (!formData.postingTarget && m.id === 'DIRECT_CANDIDATES');
                        return (
                          <div
                            key={m.id}
                            onClick={() => {
                              if (m.id === 'DIRECT_CANDIDATES') {
                                setFormData({
                                  ...formData,
                                  postingTarget: 'DIRECT_CANDIDATES',
                                  hiringType: 'DIRECT'
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  postingTarget: 'FOR_TALENTHIVE',
                                  hiringType: 'THRU_TALENTHIVE',
                                  externalApplyUrl: ''
                                });
                              }
                            }}
                            style={{
                              padding: '16px 18px',
                              borderRadius: 'var(--radius-md)',
                              border: isSelected ? '2px solid var(--primary-black)' : '1px solid var(--border-light)',
                              background: isSelected ? '#ffffff' : 'var(--bg-canvas)',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                              boxShadow: isSelected ? '0 4px 14px rgba(0,0,0,0.08)' : 'none',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                                    {m.title}
                                  </div>
                                  <div style={{ fontSize: '0.76rem', fontWeight: 500, color: 'var(--text-secondary)', marginTop: '2px' }}>
                                    {m.subtitle}
                                  </div>
                                </div>
                                <span style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 600,
                                  padding: '3px 8px',
                                  borderRadius: 'var(--radius-full)',
                                  background: isSelected ? 'var(--primary-black)' : m.badgeBg,
                                  color: isSelected ? '#ffffff' : m.badgeColor,
                                  whiteSpace: 'nowrap',
                                }}>
                                  {m.badge}
                                </span>
                              </div>

                              <ul style={{ margin: '10px 0 12px 18px', padding: 0, fontSize: '0.77rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                {m.bullets.map((b, idx) => (
                                  <li key={idx} style={{ marginBottom: '3px' }}>{b}</li>
                                ))}
                              </ul>
                            </div>

                            <div style={{
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              background: isSelected ? '#f8fafc' : '#ffffff',
                              border: '1px solid var(--border-light)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '0.73rem',
                              marginTop: '6px'
                            }}>
                              <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Candidate CTA:</span>
                              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{m.cta}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {formData.postingTarget === 'FOR_TALENTHIVE' ? (
                    <div style={{
                      padding: '14px 18px',
                      borderRadius: 'var(--radius-sm)',
                      background: '#f5f3ff',
                      border: '1.5px solid #ddd6fe',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      fontSize: '0.82rem',
                      color: '#4c1d95',
                      lineHeight: 1.5
                    }}>
                      <Sparkles size={20} color="#7c3aed" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#5b21b6', marginBottom: '3px' }}>
                          ⚡ TalentHive Managed Recruitment
                        </div>
                        <div>
                          No external application link needed. This requirement is sent to the TalentHive recruitment team. TalentHive reviews the criteria, assists in sourcing qualified candidates, and publishes an official TalentHive requisition where candidates 1-click apply directly on the platform.
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                    }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '3px' }}>
                        External Application URL (Your Careers Page or ATS) <span style={{ color: 'var(--accent-red)' }}>*</span>
                      </label>
                      <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        Candidates clicking <strong>“Apply on employer site”</strong> on the job feed will be redirected to this link to complete their application.
                      </span>
                      <input
                        type="url"
                        placeholder="https://company.com/careers/senior-engineer or https://greenhouse.io/..."
                        value={formData.externalApplyUrl || ''}
                        onChange={(e) => setFormData({ ...formData, externalApplyUrl: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: `1.5px solid ${formErrors.externalApplyUrl ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                          fontSize: '0.84rem',
                          outline: 'none',
                          background: '#ffffff'
                        }}
                      />
                      {formErrors.externalApplyUrl && (
                        <span style={{ fontSize: '0.74rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block', fontWeight: 600 }}>
                          {formErrors.externalApplyUrl}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Field 6: Job Description */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '4px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    Job Description & Responsibilities <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Detailed overview of requirements
                  </span>
                </div>
                <textarea
                  rows="6"
                  placeholder="Outline key responsibilities, technical proficiencies, qualifications, and benefits..."
                  value={formData.jobDescription}
                  onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${formErrors.jobDescription ? 'var(--accent-red)' : 'var(--border-strong)'}`,
                    fontSize: '0.88rem',
                    outline: 'none',
                    background: 'var(--bg-canvas)',
                    resize: 'vertical',
                    lineHeight: 1.6
                  }}
                />
                {formErrors.jobDescription && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', marginTop: '4px', display: 'block' }}>
                    {formErrors.jobDescription}
                  </span>
                )}
              </div>

              {/* Association Note */}
              <div style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-xs)',
                background: 'var(--bg-surface-secondary)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Building2 size={15} style={{ flexShrink: 0 }} />
                <span>
                  This requirement will be tied directly to{' '}
                  <strong>{companyProfile?.companyName || 'your company profile'}</strong>.
                </span>
              </div>
            </div>

            {/* Modal Footer / Actions */}
            <div style={{
              padding: '16px 28px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-canvas)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
                className="btn btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 18px', borderRadius: 'var(--radius-md)' }}
              >
                Cancel
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* Save as Draft Button */}
                <button
                  type="button"
                  onClick={() => handleSubmit('DRAFT')}
                  disabled={submitting}
                  className="btn btn-secondary"
                  style={{
                    fontSize: '0.85rem',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-md)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    borderColor: 'var(--border-strong)'
                  }}
                >
                  {submitting && <div className="spinner" style={{ width: '14px', height: '14px' }} />}
                  <span>Save as Draft</span>
                </button>

                {/* Post Requirement Button */}
                <button
                  type="button"
                  onClick={() => handleSubmit('POSTED')}
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{
                    fontSize: '0.85rem',
                    padding: '8px 20px',
                    borderRadius: 'var(--radius-md)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {submitting && <div className="spinner" style={{ width: '14px', height: '14px' }} />}
                  <Send size={14} />
                  <span>Post Requirement</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* APPLICANT REVIEW DRAWER / MODAL (INDEED ATS FORMAT)           */}
      {/* ============================================================ */}
      {viewApplicantsJob && (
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
            maxWidth: '840px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            boxShadow: 'var(--shadow-modal)',
            position: 'relative',
          }}>
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '20px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--border-light)',
            }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, margin: '0 0 4px 0', color: 'var(--text-main)' }}>
                  Applicants for {viewApplicantsJob.title}
                </h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {jobApplicants.length} {jobApplicants.length === 1 ? 'applicant' : 'applicants'} received • {viewApplicantsJob.department}
                </div>
              </div>

              <button
                onClick={() => setViewApplicantsJob(null)}
                className="icon-btn"
                style={{ width: '36px', height: '36px' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Applicant Content */}
            {loadingApplicants ? (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <div className="spinner" style={{ width: '28px', height: '28px', margin: '0 auto 12px' }} />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Loading applicants...</span>
              </div>
            ) : jobApplicants.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <Users size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px' }}>No applicants yet</h4>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  This posting is active on the public job feed. As candidates apply, their resumes and review statuses will appear here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {jobApplicants.map((app) => (
                  <div
                    key={app.id}
                    style={{
                      padding: '20px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {/* Top Row: Candidate Identity & Stage Selector */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}>
                      <div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          {app.candidateFullName}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {app.candidateHeadline || 'Candidate'} • {app.candidateEmail} {app.candidatePhone && `• ${app.candidatePhone}`}
                        </div>
                      </div>

                      {/* Stage Selector & Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateApplicantStatus(app.id, e.target.value)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            border: '1.5px solid var(--border-strong)',
                            background: '#ffffff',
                            color: 'var(--primary-black)',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="APPLIED">Applied</option>
                          <option value="UNDER_REVIEW">Under Review</option>
                          <option value="SHORTLISTED">Shortlisted</option>
                          <option value="INTERVIEW_SCHEDULED">Interview Requested</option>
                          <option value="OFFERED">Offer Extended</option>
                          <option value="OFFER_ACCEPTED">Offer Accepted</option>
                          <option value="OFFER_DECLINED">Offer Declined</option>
                          <option value="REJECTED">Not Selected</option>
                        </select>

                        {app.status !== 'SHORTLISTED' && app.status !== 'INTERVIEW_SCHEDULED' && app.status !== 'OFFERED' && app.status !== 'OFFER_ACCEPTED' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateApplicantStatus(app.id, 'SHORTLISTED')}
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: 'var(--radius-full)' }}
                          >
                            Shortlist
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenScheduleModal(app)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: 'var(--radius-full)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Video size={13} />
                          <span>Interview</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenOfferModal(app)}
                          className="btn btn-primary"
                          style={{ padding: '6px 14px', fontSize: '0.78rem', borderRadius: 'var(--radius-full)' }}
                        >
                          Extend Offer
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenInternalNotes(app)}
                          className="icon-btn"
                          title="Private Internal Notes"
                          style={{ width: '30px', height: '30px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-light)' }}
                        >
                          <Edit3 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Candidate Metadata Summary */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      flexWrap: 'wrap',
                      padding: '8px 12px',
                      background: '#ffffff',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-light)',
                    }}>
                      <span><strong>Experience:</strong> {app.yearsOfExperience || 0} years</span>
                      <span>•</span>
                      <span><strong>Notice Period:</strong> {app.noticePeriod || 'Immediate'}</span>
                      <span>•</span>
                      <span><strong>Expected:</strong> {app.expectedSalary ? `₹${Number(app.expectedSalary).toLocaleString()}` : 'Negotiable'}</span>
                      <span>•</span>
                      <span>
                        <strong>Resume:</strong>{' '}
                        {app.resumeUrl ? (
                          <a
                            href={app.resumeUrl.includes('token=') ? app.resumeUrl : `${app.resumeUrl}${app.resumeUrl.includes('?') ? '&' : '?'}token=${encodeURIComponent(localStorage.getItem('talenthive_token') || '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: 'var(--primary-black)',
                              textDecoration: 'underline',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <span>{app.resumeFileName || 'Resume.pdf'}</span>
                            <ExternalLink size={11} />
                          </a>
                        ) : (
                          <span>{app.resumeFileName || 'Resume.pdf'}</span>
                        )}
                      </span>
                    </div>

                    {/* Cover Note if present */}
                    {app.coverNote && (
                      <div style={{
                        fontSize: '0.84rem',
                        lineHeight: 1.5,
                        color: 'var(--text-main)',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-xs)',
                        background: '#ffffff',
                        border: '1px solid var(--border-light)',
                      }}>
                        <strong>Candidate Note: </strong>{app.coverNote}
                      </div>
                    )}

                    {/* Active Interview details if scheduled */}
                    {app.interviewScheduledAt && (
                      <div style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-xs)',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Video size={15} color="var(--primary-black)" />
                          <span>
                            <strong>Interview:</strong> {new Date(app.interviewScheduledAt).toLocaleString()} ({app.interviewType})
                          </span>
                        </div>

                        <span style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          background: app.candidateInterviewStatus === 'CONFIRMED' ? 'var(--accent-green-subtle)' : '#fef3c7',
                          color: app.candidateInterviewStatus === 'CONFIRMED' ? 'var(--accent-green)' : '#b45309',
                        }}>
                          {app.candidateInterviewStatus === 'CONFIRMED' ? 'Candidate Confirmed' : app.candidateInterviewStatus === 'RESCHEDULE_REQUESTED' ? 'Candidate Requested Reschedule' : 'Awaiting Confirmation'}
                        </span>
                      </div>
                    )}

                    {/* Active Offer Details */}
                    {(app.offerSalary || app.status === 'OFFERED' || app.status === 'OFFER_ACCEPTED' || app.status === 'OFFER_DECLINED') && (
                      <div style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-xs)',
                        background: app.status === 'OFFER_ACCEPTED' ? '#dcfce7' : app.status === 'OFFER_DECLINED' ? '#fee2e2' : '#fef3c7',
                        border: '1px solid var(--border-light)',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {app.status === 'OFFER_ACCEPTED' ? '🎉 Candidate Accepted Offer' : app.status === 'OFFER_DECLINED' ? 'Offer Declined by Candidate' : 'Formal Offer Extended'}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            Compensation: ₹{Number(app.offerSalary || 0).toLocaleString()} {app.offerCurrency || 'INR'} / year
                            {app.offerJoiningDate && ` • Target Joining: ${app.offerJoiningDate}`}
                          </div>
                          {app.offerDeclineReason && (
                            <div style={{ fontSize: '0.74rem', color: '#991b1b', marginTop: '3px' }}>
                              Decline Reason: {app.offerDeclineReason}
                            </div>
                          )}
                        </div>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: app.status === 'OFFER_ACCEPTED' ? '#166534' : app.status === 'OFFER_DECLINED' ? '#991b1b' : '#b45309',
                          color: '#ffffff',
                          textTransform: 'uppercase',
                        }}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    )}

                    {/* Private Recruiter Note Preview */}
                    {app.internalNotes && (
                      <div style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        background: '#ffffff',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-xs)',
                        padding: '8px 12px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '6px',
                      }}>
                        <span style={{ fontWeight: 700, color: 'var(--primary-black)' }}>Internal Recruiter Note:</span>
                        <span>{app.internalNotes}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SCHEDULE INTERVIEW MODAL                                     */}
      {/* ============================================================ */}
      {scheduleInterviewModalApp && (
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
          <div className="card-white th-card-pad" style={{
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
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, margin: '0 0 2px 0', color: 'var(--text-main)' }}>
                  Schedule Interview Request
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Candidate: {scheduleInterviewModalApp.candidateFullName}
                </div>
              </div>
              <button
                onClick={() => setScheduleInterviewModalApp(null)}
                className="icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitInterview}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Interview Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.interviewScheduledAt}
                  onChange={(e) => setInterviewForm((prev) => ({ ...prev, interviewScheduledAt: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Format
                  </label>
                  <select
                    value={interviewForm.interviewType}
                    onChange={(e) => setInterviewForm((prev) => ({ ...prev, interviewType: e.target.value }))}
                    className="form-input"
                    style={{ width: '100%', fontSize: '0.88rem' }}
                  >
                    <option value="VIDEO">Video Call (Google Meet/Zoom)</option>
                    <option value="PHONE">Phone Call</option>
                    <option value="IN_PERSON">In-Person Office</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    Interviewer Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah Jenkins (Head of Talent)"
                    value={interviewForm.interviewerName}
                    onChange={(e) => setInterviewForm((prev) => ({ ...prev, interviewerName: e.target.value }))}
                    className="form-input"
                    style={{ width: '100%', fontSize: '0.88rem' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Meeting URL or Location
                </label>
                <input
                  type="text"
                  placeholder="https://meet.google.com/xyz-thiv-rec"
                  value={interviewForm.meetingLink}
                  onChange={(e) => setInterviewForm((prev) => ({ ...prev, meetingLink: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Agenda & Notes for Candidate
                </label>
                <textarea
                  rows={3}
                  placeholder="Share agenda details, what to prepare, or who the candidate will meet..."
                  value={interviewForm.interviewNotes}
                  onChange={(e) => setInterviewForm((prev) => ({ ...prev, interviewNotes: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', resize: 'vertical', fontSize: '0.86rem', lineHeight: 1.5 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setScheduleInterviewModalApp(null)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                >
                  Send Interview Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* EXTEND OFFER MODAL                                           */}
      {/* ============================================================ */}
      {offerModalApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 80,
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            maxWidth: '520px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, margin: 0, color: 'var(--text-main)' }}>
                  Extend Job Offer
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Candidate: <strong>{offerModalApp.candidateFullName}</strong> • {offerModalApp.candidateEmail}
                </div>
              </div>
              <button onClick={() => setOfferModalApp(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmitOffer}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Annual Compensation (INR) <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="100000"
                    placeholder="e.g. 2400000"
                    required
                    value={offerForm.offerSalary}
                    onChange={(e) => setOfferForm((prev) => ({ ...prev, offerSalary: e.target.value }))}
                    className="form-input"
                    style={{ width: '100%', fontSize: '0.88rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Currency
                  </label>
                  <select
                    value={offerForm.offerCurrency}
                    onChange={(e) => setOfferForm((prev) => ({ ...prev, offerCurrency: e.target.value }))}
                    className="form-input"
                    style={{ width: '100%', fontSize: '0.88rem' }}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Target Joining Date
                </label>
                <input
                  type="date"
                  value={offerForm.offerJoiningDate}
                  onChange={(e) => setOfferForm((prev) => ({ ...prev, offerJoiningDate: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Offer Letter / Document Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/... or cloud link"
                  value={offerForm.offerLetterUrl}
                  onChange={(e) => setOfferForm((prev) => ({ ...prev, offerLetterUrl: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Offer Message & Terms
                </label>
                <textarea
                  rows={3}
                  placeholder="Personal welcome message, equity/bonus structure, or signing timeline..."
                  value={offerForm.offerNotes}
                  onChange={(e) => setOfferForm((prev) => ({ ...prev, offerNotes: e.target.value }))}
                  className="form-input"
                  style={{ width: '100%', resize: 'vertical', fontSize: '0.86rem', lineHeight: 1.5 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setOfferModalApp(null)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                >
                  Extend Formal Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* INTERNAL RECRUITER NOTES MODAL                              */}
      {/* ============================================================ */}
      {internalNotesModalApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 80,
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            maxWidth: '500px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0, color: 'var(--text-main)' }}>
                  Internal Recruiter Evaluation Notes
                </h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Private comments for candidate <strong>{internalNotesModalApp.candidateFullName}</strong>. Not visible to candidate.
                </div>
              </div>
              <button onClick={() => setInternalNotesModalApp(null)} className="icon-btn"><X size={18} /></button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <textarea
                rows={5}
                placeholder="Record technical interview scores, team fit observations, compensation expectations, or next round priorities..."
                value={internalNotesText}
                onChange={(e) => setInternalNotesText(e.target.value)}
                className="form-input"
                style={{ width: '100%', resize: 'vertical', fontSize: '0.86rem', lineHeight: 1.5 }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setInternalNotesModalApp(null)}
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveInternalNotes}
                className="btn btn-primary"
                style={{ padding: '8px 20px', fontSize: '0.85rem' }}
              >
                Save Private Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
