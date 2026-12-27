import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { candidateProfileApi } from '../api/candidateProfileApi';
import { resumeApi } from '../api/resumeApi';
import {
  Mail, Phone, MapPin, Briefcase, GraduationCap, Award,
  Globe, FileText, CheckCircle2, AlertCircle,
  Edit3, Plus, Trash2, ExternalLink, ArrowLeft, Save, X, Sparkles,
  Download, Eye, Share2, Shield, Clock, Star, UploadCloud, Check
} from 'lucide-react';

const GithubIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const SUGGESTED_SKILLS = [
  'Java', 'Spring Boot', 'React.js', 'TypeScript', 'PostgreSQL',
  'Docker', 'Kubernetes', 'Node.js', 'Python', 'AWS', 'REST APIs',
  'Microservices', 'GraphQL', 'System Design', 'Git', 'CI/CD'
];

export const CandidateProfilePage = ({ onNavigateBack }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeModal, setActiveModal] = useState(null); // 'edit-basic' | 'add-exp' | 'edit-exp' | 'add-edu' | 'edit-edu' | 'add-cert' | 'edit-pref' | 'upload-resume'
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [newSkillProficiency, setNewSkillProficiency] = useState('Intermediate');
  const [copiedLink, setCopiedLink] = useState(false);

  // Form states for modals
  const [basicForm, setBasicForm] = useState({
    headline: '',
    summary: '',
    phone: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    remotePreference: 'HYBRID',
    openToRelocation: true,
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    isPublic: true,
  });

  const [expForm, setExpForm] = useState({
    jobTitle: '',
    companyName: '',
    location: '',
    workplaceType: 'Hybrid',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
  });

  const [eduForm, setEduForm] = useState({
    institution: '',
    degree: '',
    fieldOfStudy: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    grade: '',
  });

  const [certForm, setCertForm] = useState({
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expirationDate: '',
    credentialId: '',
    credentialUrl: '',
  });

  const [prefForm, setPrefForm] = useState({
    currentJobTitle: '',
    yearsOfExperience: 0,
    desiredJobTitle: '',
    desiredJobType: 'Full-time',
    expectedSalary: '',
    expectedSalaryCurrency: 'INR',
    expectedSalaryPeriod: 'YEARLY',
    noticePeriod: '30 Days',
  });

  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [resumeModalData, setResumeModalData] = useState({
    id: null,
    title: '',
    fileName: '',
    fileUrl: '',
    isDefault: false,
  });
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [resumeForm, setResumeForm] = useState({
    resumeFileName: '',
    resumeUrl: '',
  });

  useEffect(() => {
    loadProfile();
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoadingResumes(true);
      const res = await resumeApi.getMyResumes();
      if (res && res.data) {
        setResumes(res.data);
      }
    } catch (err) {
      console.warn('Could not load resumes:', err);
    } finally {
      setLoadingResumes(false);
    }
  };

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await candidateProfileApi.getProfile();
      if (response && response.data) {
        setProfile(response.data);
      } else {
        // Fallback default state for new candidate
        setProfile(createInitialProfileState());
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(createInitialProfileState());
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const createInitialProfileState = () => ({
    id: null,
    candidateFirstName: user?.firstName || 'Candidate',
    candidateLastName: user?.lastName || '',
    candidateEmail: user?.email || '',
    candidatePhone: user?.phone || '',
    headline: 'Software Engineer',
    summary: 'Write a compelling summary about your experience, key skills, and career achievements.',
    phone: user?.phone || '',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    postalCode: '560001',
    remotePreference: 'HYBRID',
    openToRelocation: true,
    currentJobTitle: 'Software Engineer',
    yearsOfExperience: 3,
    desiredJobTitle: 'Senior Software Engineer',
    desiredJobType: 'Full-time',
    expectedSalary: 2000000,
    expectedSalaryCurrency: 'INR',
    expectedSalaryPeriod: 'YEARLY',
    noticePeriod: '30 Days',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    resumeFileName: 'Resume.pdf',
    resumeUrl: '',
    isPublic: true,
    completionPercentage: 45,
    experiences: [],
    educations: [],
    skills: [
      { name: 'Java', proficiency: 'Advanced', yearsOfExperience: 3 },
      { name: 'React.js', proficiency: 'Advanced', yearsOfExperience: 3 },
      { name: 'Spring Boot', proficiency: 'Advanced', yearsOfExperience: 3 }
    ],
    certifications: []
  });

  const saveProfileData = async (updatedProfile) => {
    setSaving(true);
    setError('');
    setSuccessMessage('');
    try {
      const payload = {
        headline: updatedProfile.headline,
        summary: updatedProfile.summary,
        phone: updatedProfile.phone,
        city: updatedProfile.city,
        state: updatedProfile.state,
        country: updatedProfile.country,
        postalCode: updatedProfile.postalCode,
        remotePreference: updatedProfile.remotePreference,
        openToRelocation: updatedProfile.openToRelocation,
        currentJobTitle: updatedProfile.currentJobTitle,
        yearsOfExperience: updatedProfile.yearsOfExperience,
        desiredJobTitle: updatedProfile.desiredJobTitle,
        desiredJobType: updatedProfile.desiredJobType,
        expectedSalary: (updatedProfile.expectedSalary !== '' && updatedProfile.expectedSalary !== null && updatedProfile.expectedSalary !== undefined)
          ? Number(String(updatedProfile.expectedSalary).replace(/[^0-9]/g, ''))
          : null,
        expectedSalaryCurrency: updatedProfile.expectedSalaryCurrency || 'INR',
        expectedSalaryPeriod: updatedProfile.expectedSalaryPeriod || 'YEARLY',
        noticePeriod: updatedProfile.noticePeriod || '30 Days',
        linkedinUrl: updatedProfile.linkedinUrl,
        githubUrl: updatedProfile.githubUrl,
        portfolioUrl: updatedProfile.portfolioUrl,
        resumeFileName: updatedProfile.resumeFileName,
        resumeUrl: updatedProfile.resumeUrl,
        isPublic: updatedProfile.isPublic,
        experiences: (updatedProfile.experiences || []).map(exp => ({
          ...exp,
          isCurrent: Boolean(exp.isCurrent)
        })),
        educations: (updatedProfile.educations || []).map(edu => ({
          ...edu,
          isCurrent: Boolean(edu.isCurrent)
        })),
        skills: updatedProfile.skills || [],
        certifications: updatedProfile.certifications || []
      };

      const res = await candidateProfileApi.saveProfile(payload);
      if (res && res.data) {
        setProfile(res.data);
      } else {
        setProfile(updatedProfile);
      }
      setSuccessMessage('Profile changes saved successfully');
      setTimeout(() => setSuccessMessage(''), 3500);
      setActiveModal(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // Open Edit Modals
  const openEditBasicModal = () => {
    setBasicForm({
      headline: profile?.headline || '',
      summary: profile?.summary || '',
      phone: profile?.phone || profile?.candidatePhone || '',
      city: profile?.city || '',
      state: profile?.state || '',
      country: profile?.country || '',
      postalCode: profile?.postalCode || '',
      remotePreference: profile?.remotePreference || 'HYBRID',
      openToRelocation: profile?.openToRelocation ?? true,
      linkedinUrl: profile?.linkedinUrl || '',
      githubUrl: profile?.githubUrl || '',
      portfolioUrl: profile?.portfolioUrl || '',
      isPublic: profile?.isPublic ?? true,
    });
    setActiveModal('edit-basic');
  };

  const handleSaveBasic = (e) => {
    e.preventDefault();
    const updated = {
      ...profile,
      ...basicForm,
    };
    saveProfileData(updated);
  };

  const openAddExperienceModal = () => {
    setExpForm({
      jobTitle: '',
      companyName: '',
      location: '',
      workplaceType: 'Hybrid',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
    });
    setSelectedItemIndex(null);
    setActiveModal('add-exp');
  };

  const openEditExperienceModal = (index) => {
    const exp = profile.experiences[index];
    setExpForm({
      jobTitle: exp.jobTitle || '',
      companyName: exp.companyName || '',
      location: exp.location || '',
      workplaceType: exp.workplaceType || 'Hybrid',
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      isCurrent: exp.isCurrent || false,
      description: exp.description || '',
    });
    setSelectedItemIndex(index);
    setActiveModal('edit-exp');
  };

  const handleSaveExperience = (e) => {
    e.preventDefault();
    if (!expForm.jobTitle.trim() || !expForm.companyName.trim()) {
      setError('Job title and company name are required');
      return;
    }
    const experiences = [...(profile.experiences || [])];
    if (selectedItemIndex !== null) {
      experiences[selectedItemIndex] = { ...expForm };
    } else {
      experiences.unshift({ ...expForm });
    }
    saveProfileData({ ...profile, experiences });
  };

  const handleDeleteExperience = (index) => {
    const experiences = profile.experiences.filter((_, i) => i !== index);
    saveProfileData({ ...profile, experiences });
  };

  const openAddEducationModal = () => {
    setEduForm({
      institution: '',
      degree: '',
      fieldOfStudy: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      grade: '',
    });
    setSelectedItemIndex(null);
    setActiveModal('add-edu');
  };

  const openEditEducationModal = (index) => {
    const edu = profile.educations[index];
    setEduForm({
      institution: edu.institution || '',
      degree: edu.degree || '',
      fieldOfStudy: edu.fieldOfStudy || '',
      location: edu.location || '',
      startDate: edu.startDate || '',
      endDate: edu.endDate || '',
      isCurrent: edu.isCurrent || false,
      grade: edu.grade || '',
    });
    setSelectedItemIndex(index);
    setActiveModal('edit-edu');
  };

  const handleSaveEducation = (e) => {
    e.preventDefault();
    if (!eduForm.institution.trim() || !eduForm.degree.trim()) {
      setError('Institution and degree are required');
      return;
    }
    const educations = [...(profile.educations || [])];
    if (selectedItemIndex !== null) {
      educations[selectedItemIndex] = { ...eduForm };
    } else {
      educations.push({ ...eduForm });
    }
    saveProfileData({ ...profile, educations });
  };

  const handleDeleteEducation = (index) => {
    const educations = profile.educations.filter((_, i) => i !== index);
    saveProfileData({ ...profile, educations });
  };

  const handleAddSkill = (skillName, proficiency = 'Intermediate') => {
    const trimmed = (skillName || newSkillInput).trim();
    if (!trimmed) return;
    const exists = profile.skills?.some(s => s.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setNewSkillInput('');
      return;
    }
    const skills = [...(profile.skills || []), { name: trimmed, proficiency: proficiency || newSkillProficiency }];
    setNewSkillInput('');
    saveProfileData({ ...profile, skills });
  };

  const handleDeleteSkill = (skillIndex) => {
    const skills = profile.skills.filter((_, i) => i !== skillIndex);
    saveProfileData({ ...profile, skills });
  };

  const openAddCertificationModal = () => {
    setCertForm({
      name: '',
      issuingOrganization: '',
      issueDate: '',
      expirationDate: '',
      credentialId: '',
      credentialUrl: '',
    });
    setActiveModal('add-cert');
  };

  const handleSaveCertification = (e) => {
    e.preventDefault();
    if (!certForm.name.trim() || !certForm.issuingOrganization.trim()) {
      setError('Certification name and issuing organization are required');
      return;
    }
    const certifications = [...(profile.certifications || []), { ...certForm }];
    saveProfileData({ ...profile, certifications });
  };

  const handleDeleteCertification = (index) => {
    const certifications = profile.certifications.filter((_, i) => i !== index);
    saveProfileData({ ...profile, certifications });
  };

  const openEditPreferencesModal = () => {
    setPrefForm({
      currentJobTitle: profile?.currentJobTitle || '',
      yearsOfExperience: profile?.yearsOfExperience || 0,
      desiredJobTitle: profile?.desiredJobTitle || '',
      desiredJobType: profile?.desiredJobType || 'Full-time',
      expectedSalary: profile?.expectedSalary || '',
      expectedSalaryCurrency: profile?.expectedSalaryCurrency || 'INR',
      expectedSalaryPeriod: profile?.expectedSalaryPeriod || 'YEARLY',
      noticePeriod: profile?.noticePeriod || '30 Days',
    });
    setActiveModal('edit-pref');
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    const updated = {
      ...profile,
      ...prefForm,
    };
    saveProfileData(updated);
  };

  const processSelectedFile = (file) => {
    if (!file) return;
    const name = file.name || '';
    const ext = name.substring(name.lastIndexOf('.')).toLowerCase();
    const allowed = ['.pdf', '.doc', '.docx'];
    if (!allowed.includes(ext)) {
      setError('Please select a valid PDF or Word document (.pdf, .doc, .docx)');
      setTimeout(() => setError(''), 4000);
      return;
    }

    setSelectedFile(file);
    const cleanBase = name.substring(0, name.lastIndexOf('.')).replace(/[_-]/g, ' ');
    setResumeModalData((prev) => ({
      ...prev,
      title: prev.title ? prev.title : cleanBase,
      fileName: name,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleOpenAddResumeModal = () => {
    setSelectedFile(null);
    setIsDragging(false);
    setResumeModalData({
      id: null,
      title: '',
      fileName: '',
      fileUrl: '',
      isDefault: resumes.length === 0,
    });
    setActiveModal('upload-resume');
  };

  const handleOpenEditResumeModal = (resumeItem) => {
    setSelectedFile(null);
    setIsDragging(false);
    setResumeModalData({
      id: resumeItem.id,
      title: resumeItem.title,
      fileName: resumeItem.fileName,
      fileUrl: resumeItem.fileUrl || '',
      isDefault: resumeItem.isDefault,
    });
    setActiveModal('upload-resume');
  };

  const handleSetDefaultResume = async (resumeId) => {
    try {
      setSaving(true);
      await resumeApi.setDefaultResume(resumeId);
      await loadResumes();
      setSuccessMessage('Default resume updated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update default resume');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      setSaving(true);
      await resumeApi.deleteResume(resumeId);
      await loadResumes();
      setSuccessMessage('Resume deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete resume');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveResumeSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (selectedFile) {
        // Upload real file from candidate's local system!
        await resumeApi.uploadResume(
          selectedFile,
          resumeModalData.title.trim() || selectedFile.name,
          resumeModalData.isDefault
        );
      } else if (resumeModalData.id) {
        // Update existing title/default
        await resumeApi.updateResume(resumeModalData.id, {
          title: resumeModalData.title.trim(),
          isDefault: resumeModalData.isDefault,
        });
      } else {
        setError('Please select a resume file from your computer to upload');
        setSaving(false);
        return;
      }
      await loadResumes();
      setActiveModal(null);
      setSelectedFile(null);
      setSuccessMessage('Resume uploaded and saved successfully from local system!');
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to upload resume');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPreview = (resumeItem) => {
    if (!resumeItem) return;
    const url = resumeApi.getDownloadUrl(resumeItem.id);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openResumeModal = () => {
    handleOpenAddResumeModal();
  };

  const handleShareProfile = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  const completionScore = profile?.completionPercentage ?? 80;

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Loading Candidate Profile...</span>
      </div>
    );
  }

  const fullName = `${profile?.candidateFirstName || user?.firstName || 'Candidate'} ${profile?.candidateLastName || user?.lastName || ''}`.trim();
  const initials = (profile?.candidateFirstName?.[0] || 'C') + (profile?.candidateLastName?.[0] || '');

  return (
    <div
      className="th-page-container"
      style={{
        maxWidth: '1080px',
        margin: '0 auto',
        padding: '36px 20px 90px',
        width: '100%',
      }}
    >
      {/* Top Bar with Back & Share */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '10px',
      }}>
        <button
          onClick={onNavigateBack}
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={16} />
          <span>Dashboard</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleShareProfile}
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <Share2 size={15} />
            <span>{copiedLink ? 'Copied link!' : 'Share Profile'}</span>
          </button>

          <button
            onClick={openEditBasicModal}
            className="btn btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
          >
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Alert Messages */}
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
          fontSize: '0.9rem',
          border: '1px solid rgba(239, 68, 68, 0.2)',
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--accent-green-subtle)',
          color: 'var(--accent-green)',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.9rem',
          border: '1px solid rgba(16, 185, 129, 0.2)',
        }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Candidate Header Card */}
      <div className="card-white th-card-pad" style={{
        padding: '36px',
        marginBottom: '28px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}>
          {/* Top Row: Avatar + Identity + Status Badges */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', flex: '1 1 240px', minWidth: 0 }}>
              {/* Monogram Avatar */}
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '24px',
                background: 'var(--primary-black)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                flexShrink: 0,
              }}>
                {initials}
              </div>

              <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                  <h1 style={{
                    fontSize: '1.85rem',
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.2,
                    color: 'var(--primary-black)'
                  }}>
                    {fullName}
                  </h1>
                  {profile?.isPublic ? (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--accent-green-subtle)',
                      color: 'var(--accent-green)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}>
                      <Shield size={12} />
                      Verified Profile
                    </span>
                  ) : (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--bg-canvas)',
                      color: 'var(--text-muted)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}>
                      Private
                    </span>
                  )}
                </div>

                <div style={{
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '10px'
                }}>
                  {profile?.headline || 'Add your professional headline'}
                </div>

                {/* Preference Badges (Indeed style) */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--text-main)',
                  }}>
                    <Briefcase size={13} />
                    {profile?.remotePreference === 'REMOTE' ? 'Open to Remote only' :
                     profile?.remotePreference === 'HYBRID' ? 'Open to Hybrid & Remote' : 'Available on-site'}
                  </span>

                  {profile?.openToRelocation && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--text-main)',
                    }}>
                      <MapPin size={13} />
                      Willing to Relocate
                    </span>
                  )}

                  {profile?.noticePeriod && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--text-main)',
                    }}>
                      <Clock size={13} />
                      Notice: {profile.noticePeriod}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Edit Header Action */}
            <button
              onClick={openEditBasicModal}
              className="icon-btn"
              title="Edit Profile Details"
              style={{ width: '40px', height: '40px', borderRadius: '12px' }}
            >
              <Edit3 size={16} />
            </button>
          </div>

          {/* Contact Strip */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '20px',
            paddingTop: '20px',
            borderTop: '1px solid var(--border-light)',
            fontSize: '0.86rem',
            color: 'var(--text-secondary)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={15} style={{ color: 'var(--text-muted)' }} />
              <span>{profile?.candidateEmail || user?.email}</span>
            </div>

            {(profile?.phone || profile?.candidatePhone) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} style={{ color: 'var(--text-muted)' }} />
                <span>{profile.phone || profile.candidatePhone}</span>
              </div>
            )}

            {(profile?.city || profile?.country) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={15} style={{ color: 'var(--text-muted)' }} />
                <span>{[profile.city, profile.state, profile.country].filter(Boolean).join(', ')}</span>
              </div>
            )}

            {/* Social / Portfolio Links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto', flexWrap: 'wrap' }}>
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '4px 12px', fontSize: '0.78rem', height: '30px' }}
                >
                  <LinkedinIcon size={13} />
                  <span>LinkedIn</span>
                  <ExternalLink size={11} />
                </a>
              )}

              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '4px 12px', fontSize: '0.78rem', height: '30px' }}
                >
                  <GithubIcon size={13} />
                  <span>GitHub</span>
                  <ExternalLink size={11} />
                </a>
              )}

              {profile?.portfolioUrl && (
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '4px 12px', fontSize: '0.78rem', height: '30px' }}
                >
                  <Globe size={13} />
                  <span>Portfolio</span>
                  <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>

          {/* Profile Strength & Completion Progress Meter (Indeed-Style) */}
          <div style={{
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px',
            border: '1px solid var(--border-light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Sparkles size={16} style={{ color: 'var(--primary-black)' }} />
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--primary-black)' }}>
                  Profile Strength: {completionScore}%
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {completionScore >= 80 ? '• Excellent for matching' : '• Complete sections to boost visibility'}
                </span>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                {completionScore}/100
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'var(--border-light)',
              borderRadius: '999px',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${completionScore}%`,
                height: '100%',
                backgroundColor: 'var(--primary-black)',
                borderRadius: '999px',
                transition: 'width 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
              }} />
            </div>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '0.76rem',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} color="var(--accent-green)" /> Bio Summary
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} color={(profile?.experiences?.length || 0) > 0 ? "var(--accent-green)" : "var(--text-muted)"} />
                Work History ({(profile?.experiences?.length || 0)})
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} color={(profile?.educations?.length || 0) > 0 ? "var(--accent-green)" : "var(--text-muted)"} />
                Education ({(profile?.educations?.length || 0)})
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} color={(profile?.skills?.length || 0) >= 3 ? "var(--accent-green)" : "var(--text-muted)"} />
                Skills ({(profile?.skills?.length || 0)})
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} color={profile?.resumeFileName ? "var(--accent-green)" : "var(--text-muted)"} />
                Resume CV
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Column (Experience, Education, Bio) + Right Column (Preferences, Skills, Resume) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '24px',
        alignItems: 'start',
      }}>
        {/* Left Column (Main Profile Content) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Section: Professional Summary */}
          <div className="card-white th-card-pad" style={{ padding: '28px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={18} />
                <span>Professional Summary</span>
              </h2>
              <button
                onClick={openEditBasicModal}
                className="btn btn-secondary"
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>

            <p style={{
              fontSize: '0.92rem',
              lineHeight: 1.65,
              color: 'var(--text-secondary)',
              whiteSpace: 'pre-line',
            }}>
              {profile?.summary || 'No summary provided yet. Share a brief overview of your background, experience, and career objectives.'}
            </p>
          </div>

          {/* Section: Work Experience */}
          <div className="card-white th-card-pad" style={{ padding: '28px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Briefcase size={18} />
                  <span>Work Experience</span>
                </h2>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Highlight your employment history and impact
                </div>
              </div>
              <button
                onClick={openAddExperienceModal}
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
              >
                <Plus size={14} />
                <span>Add Experience</span>
              </button>
            </div>

            {(!profile?.experiences || profile.experiences.length === 0) ? (
              <div style={{
                textAlign: 'center',
                padding: '36px 16px',
                background: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-muted)',
              }}>
                <Briefcase size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
                <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  No work experience added
                </div>
                <div style={{ fontSize: '0.82rem', marginBottom: '14px' }}>
                  Adding past roles increases employer interview requests by 4x.
                </div>
                <button
                  onClick={openAddExperienceModal}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '6px 14px' }}
                >
                  <Plus size={13} />
                  <span>Add Past or Current Role</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {profile.experiences.map((exp, index) => (
                  <div
                    key={exp.id || index}
                    style={{
                      padding: '20px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      position: 'relative',
                      transition: 'var(--transition)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '10px' }}>
                      <div style={{ minWidth: 0, flex: '1 1 180px' }}>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary-black)' }}>
                          {exp.jobTitle}
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {exp.companyName} {exp.location && `• ${exp.location}`}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => openEditExperienceModal(index)}
                          className="icon-btn"
                          title="Edit Experience"
                          style={{ width: '32px', height: '32px', borderRadius: '8px' }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteExperience(index)}
                          className="icon-btn"
                          title="Remove Experience"
                          style={{ width: '32px', height: '32px', borderRadius: '8px', color: 'var(--accent-red)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Metadata tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', fontSize: '0.78rem' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-light)',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}>
                        {exp.startDate || 'Start'} – {exp.isCurrent ? 'Present' : (exp.endDate || 'End')}
                      </span>

                      {exp.workplaceType && (
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-light)',
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                        }}>
                          {exp.workplaceType}
                        </span>
                      )}

                      {exp.isCurrent && (
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--accent-green-subtle)',
                          color: 'var(--accent-green)',
                          fontWeight: 700,
                        }}>
                          Current Role
                        </span>
                      )}
                    </div>

                    {exp.description && (
                      <div style={{
                        fontSize: '0.88rem',
                        lineHeight: 1.6,
                        color: 'var(--text-secondary)',
                        whiteSpace: 'pre-line',
                      }}>
                        {exp.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Education */}
          <div className="card-white th-card-pad" style={{ padding: '28px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <GraduationCap size={18} />
                  <span>Education</span>
                </h2>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Degrees, diplomas, and academic background
                </div>
              </div>
              <button
                onClick={openAddEducationModal}
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
              >
                <Plus size={14} />
                <span>Add Education</span>
              </button>
            </div>

            {(!profile?.educations || profile.educations.length === 0) ? (
              <div style={{
                textAlign: 'center',
                padding: '36px 16px',
                background: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-muted)',
              }}>
                <GraduationCap size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
                <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  No education history added
                </div>
                <div style={{ fontSize: '0.82rem', marginBottom: '14px' }}>
                  Showcase your university or college credentials to recruiters.
                </div>
                <button
                  onClick={openAddEducationModal}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '6px 14px' }}
                >
                  <Plus size={13} />
                  <span>Add Education Details</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {profile.educations.map((edu, index) => (
                  <div
                    key={edu.id || index}
                    style={{
                      padding: '18px 20px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: '1 1 180px' }}>
                      <div style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--primary-black)' }}>
                        {edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {edu.institution} {edu.location && `• ${edu.location}`}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px', fontSize: '0.78rem', flexWrap: 'wrap' }}>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {edu.startDate || 'Start'} – {edu.isCurrent ? 'Present (Enrolled)' : (edu.endDate || 'Graduated')}
                        </span>
                        {edu.grade && (
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-light)',
                            fontWeight: 700,
                          }}>
                            {edu.grade}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => openEditEducationModal(index)}
                        className="icon-btn"
                        title="Edit Education"
                        style={{ width: '32px', height: '32px', borderRadius: '8px' }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteEducation(index)}
                        className="icon-btn"
                        title="Remove Education"
                        style={{ width: '32px', height: '32px', borderRadius: '8px', color: 'var(--accent-red)' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Certifications & Licenses */}
          <div className="card-white th-card-pad" style={{ padding: '28px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Award size={18} />
                  <span>Certifications & Licenses</span>
                </h2>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Industry credentials and certificates
                </div>
              </div>
              <button
                onClick={openAddCertificationModal}
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
              >
                <Plus size={14} />
                <span>Add Certification</span>
              </button>
            </div>

            {(!profile?.certifications || profile.certifications.length === 0) ? (
              <div style={{
                textAlign: 'center',
                padding: '30px 16px',
                background: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-muted)',
              }}>
                <Award size={30} style={{ marginBottom: '8px', opacity: 0.5 }} />
                <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  No certifications added yet
                </div>
                <div style={{ fontSize: '0.8rem', marginBottom: '12px' }}>
                  Add AWS, Oracle, Google Cloud or other certifications to boost credibility.
                </div>
                <button
                  onClick={openAddCertificationModal}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '5px 12px' }}
                >
                  <Plus size={12} />
                  <span>Add First Certificate</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {profile.certifications.map((cert, index) => (
                  <div
                    key={cert.id || index}
                    style={{
                      padding: '16px 18px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: '1 1 180px' }}>
                      <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--primary-black)' }}>
                        {cert.name}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {cert.issuingOrganization} {cert.issueDate && `• Issued ${cert.issueDate}`}
                      </div>
                      {cert.credentialId && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Credential ID: {cert.credentialId}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          <span>Verify</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                      <button
                        onClick={() => handleDeleteCertification(index)}
                        className="icon-btn"
                        title="Remove"
                        style={{ width: '30px', height: '30px', borderRadius: '8px', color: 'var(--accent-red)' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Preferences, Skills, Resume, Settings) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Section: Resumes & Documents Management */}
          <div className="card-white th-card-pad" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={17} />
                  <span>Resumes & CVs</span>
                </h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                  Manage multiple tailored resumes for different roles
                </p>
              </div>
              <button
                onClick={handleOpenAddResumeModal}
                className="btn btn-secondary"
                style={{ padding: '5px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={13} />
                <span>Add Resume</span>
              </button>
            </div>

            {loadingResumes ? (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                Loading resumes...
              </div>
            ) : resumes.length === 0 ? (
              <div style={{
                padding: '24px',
                textAlign: 'center',
                background: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-sm)',
                border: '1px dashed var(--border-light)',
              }}>
                <FileText size={24} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary-black)' }}>
                  No resumes uploaded yet
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Upload a PDF resume to attach to job applications
                </div>
                <button
                  onClick={handleOpenAddResumeModal}
                  className="btn btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                >
                  <Plus size={13} />
                  <span>Upload Resume</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {resumes.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-sm)',
                      background: r.isDefault ? '#ffffff' : 'var(--bg-canvas)',
                      border: r.isDefault ? '2px solid var(--primary-black)' : '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 180px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          background: r.isDefault ? 'var(--primary-black)' : 'var(--border-light)',
                          color: r.isDefault ? '#ffffff' : 'var(--text-main)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          <FileText size={18} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <a
                              href={resumeApi.getDownloadUrl(r.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontWeight: 800,
                                fontSize: '0.88rem',
                                color: 'var(--primary-black)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                cursor: 'pointer',
                                maxWidth: '100%',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                              title="Open resume document in separate tab"
                            >
                              <span>{r.title}</span>
                              <ExternalLink size={11} color="var(--text-muted)" />
                            </a>
                            {r.isDefault && (
                              <span style={{
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: '#0c0d11',
                                color: '#ffffff',
                                letterSpacing: '0.04em',
                              }}>
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {r.fileName} • {r.fileSizeBytes ? `${Math.round(r.fileSizeBytes / 1024)} KB` : '420 KB'}
                          </div>
                        </div>
                      </div>

                      {/* Top Action Menu */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <a
                          href={resumeApi.getDownloadUrl(r.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-btn"
                          title="View Resume in Separate Tab"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'inherit',
                            textDecoration: 'none'
                          }}
                        >
                          <Eye size={14} />
                        </a>
                        <a
                          href={resumeApi.getDownloadUrl(r.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="icon-btn"
                          title="Download File"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'inherit',
                            textDecoration: 'none'
                          }}
                        >
                          <Download size={13} />
                        </a>
                        <button
                          onClick={() => handleOpenEditResumeModal(r)}
                          className="icon-btn"
                          title="Edit Title"
                          style={{ width: '28px', height: '28px', borderRadius: '6px' }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteResume(r.id)}
                          className="icon-btn"
                          title="Delete Resume"
                          style={{ width: '28px', height: '28px', borderRadius: '6px', color: 'var(--accent-red)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Status / Make Default Action */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--border-light)',
                      fontSize: '0.74rem',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {r.updatedAt ? `Updated ${new Date(r.updatedAt).toLocaleDateString()}` : 'Uploaded recently'}
                      </span>
                      {!r.isDefault ? (
                        <button
                          onClick={() => handleSetDefaultResume(r.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontWeight: 700,
                            fontSize: '0.74rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            textDecoration: 'underline',
                          }}
                        >
                          <Star size={11} />
                          <span>Make Default</span>
                        </button>
                      ) : (
                        <span style={{ color: 'var(--accent-green)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={11} />
                          <span>Attached to Quick Apply</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Job & Career Preferences (Indeed-Style) */}
          <div className="card-white th-card-pad" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Briefcase size={17} />
                  <span>Job Preferences</span>
                </h2>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Helps employers match open positions
                </div>
              </div>
              <button
                onClick={openEditPreferencesModal}
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Desired Job Title</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary-black)', marginTop: '2px' }}>
                  {profile?.desiredJobTitle || 'Not specified'}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '10px' }}>
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Job Type</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '2px' }}>
                    {profile?.desiredJobType || 'Full-time'}
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Experience</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '2px' }}>
                    {profile?.yearsOfExperience ? `${profile.yearsOfExperience} Years` : '0-1 Year'}
                  </div>
                </div>
              </div>

              <div style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Target Salary</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary-black)', marginTop: '2px' }}>
                  {profile?.expectedSalary
                    ? `${profile.expectedSalaryCurrency || 'INR'} ${Number(profile.expectedSalary).toLocaleString()} / ${profile.expectedSalaryPeriod?.toLowerCase() || 'year'}`
                    : 'Negotiable / Flexible'}
                </div>
              </div>

              <div style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-light)',
              }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Availability / Notice Period</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '2px' }}>
                  {profile?.noticePeriod || 'Immediate'}
                </div>
              </div>
            </div>
          </div>

          {/* Section: Skills & Competencies */}
          <div className="card-white th-card-pad" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={17} />
                  <span>Skills & Proficiencies</span>
                </h2>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {profile?.skills?.length || 0} skills listed
                </div>
              </div>
            </div>

            {/* Quick Add Skill Input */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Type a skill (e.g. Java, Docker)..."
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                style={{
                  flex: 1,
                  minWidth: '160px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <select
                value={newSkillProficiency}
                onChange={(e) => setNewSkillProficiency(e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.82rem',
                  background: 'var(--bg-surface)',
                  outline: 'none',
                }}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button
                type="button"
                onClick={() => handleAddSkill()}
                className="btn btn-primary"
                style={{ padding: '8px 14px', fontSize: '0.82rem' }}
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Quick Suggested Skill Chips */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Quick suggestions:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {SUGGESTED_SKILLS.slice(0, 8).map(suggested => {
                  const alreadyAdded = profile?.skills?.some(s => s.name.toLowerCase() === suggested.toLowerCase());
                  if (alreadyAdded) return null;
                  return (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => handleAddSkill(suggested, 'Advanced')}
                      style={{
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-canvas)',
                        border: '1px dashed var(--border-strong)',
                        fontSize: '0.72rem',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Plus size={10} />
                      <span>{suggested}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Skills Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(!profile?.skills || profile.skills.length === 0) ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  No skills added yet. Add key technologies to improve job recommendations.
                </div>
              ) : (
                profile.skills.map((skill, index) => (
                  <span
                    key={skill.id || index}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '5px 10px 5px 12px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-light)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--primary-black)',
                    }}
                  >
                    <span>{skill.name}</span>
                    {skill.proficiency && (
                      <span style={{
                        fontSize: '0.68rem',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--bg-surface)',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border-subtle)',
                      }}>
                        {skill.proficiency}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(index)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text-muted)',
                      }}
                      title="Remove skill"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Section: Profile Visibility Toggle */}
          <div className="card-white th-card-pad" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Eye size={18} />
                <span style={{ fontWeight: 800, fontSize: '0.98rem' }}>Profile Visibility</span>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={profile?.isPublic ?? true}
                  onChange={(e) => saveProfileData({ ...profile, isPublic: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary-black)' }}
                />
              </label>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {profile?.isPublic
                ? 'Your profile is searchable by verified hiring managers & recruiters on TalentHive.'
                : 'Your profile is private and will only be visible to employers when you actively apply.'}
            </p>
          </div>

        </div>
      </div>

      {/* ================= MODAL: EDIT BASIC & CONTACT INFO ================= */}
      {activeModal === 'edit-basic' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '640px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Edit Candidate Profile</h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveBasic}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Professional Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Full-Stack Engineer | React & Spring Boot"
                  value={basicForm.headline}
                  onChange={(e) => setBasicForm({ ...basicForm, headline: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Professional Summary</label>
                <textarea
                  rows={4}
                  placeholder="Summarize your key achievements, strengths, and what you're looking for..."
                  value={basicForm.summary}
                  onChange={(e) => setBasicForm({ ...basicForm, summary: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Phone</label>
                  <input
                    type="text"
                    value={basicForm.phone}
                    onChange={(e) => setBasicForm({ ...basicForm, phone: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>City</label>
                  <input
                    type="text"
                    value={basicForm.city}
                    onChange={(e) => setBasicForm({ ...basicForm, city: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>State / Region</label>
                  <input
                    type="text"
                    value={basicForm.state}
                    onChange={(e) => setBasicForm({ ...basicForm, state: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Country</label>
                  <input
                    type="text"
                    value={basicForm.country}
                    onChange={(e) => setBasicForm({ ...basicForm, country: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Remote Preference</label>
                  <select
                    value={basicForm.remotePreference}
                    onChange={(e) => setBasicForm({ ...basicForm, remotePreference: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', background: 'var(--bg-surface)'
                    }}
                  >
                    <option value="REMOTE">Remote Only</option>
                    <option value="HYBRID">Hybrid & Remote</option>
                    <option value="ON_SITE">On-Site Only</option>
                    <option value="OPEN_TO_ANY">Open to Any</option>
                  </select>
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', marginTop: '28px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input
                      type="checkbox"
                      checked={basicForm.openToRelocation}
                      onChange={(e) => setBasicForm({ ...basicForm, openToRelocation: e.target.checked })}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--primary-black)' }}
                    />
                    <span>Willing to Relocate</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>LinkedIn Profile URL</label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={basicForm.linkedinUrl}
                  onChange={(e) => setBasicForm({ ...basicForm, linkedinUrl: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>GitHub Profile URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/username"
                  value={basicForm.githubUrl}
                  onChange={(e) => setBasicForm({ ...basicForm, githubUrl: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Portfolio / Website URL</label>
                <input
                  type="url"
                  placeholder="https://yourportfolio.dev"
                  value={basicForm.portfolioUrl}
                  onChange={(e) => setBasicForm({ ...basicForm, portfolioUrl: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT WORK EXPERIENCE ================= */}
      {(activeModal === 'add-exp' || activeModal === 'edit-exp') && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {activeModal === 'add-exp' ? 'Add Work Experience' : 'Edit Work Experience'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveExperience}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Job Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Software Engineer"
                  value={expForm.jobTitle}
                  onChange={(e) => setExpForm({ ...expForm, jobTitle: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google, Razorpay, Microsoft"
                  value={expForm.companyName}
                  onChange={(e) => setExpForm({ ...expForm, companyName: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru, India"
                    value={expForm.location}
                    onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Workplace Type</label>
                  <select
                    value={expForm.workplaceType}
                    onChange={(e) => setExpForm({ ...expForm, workplaceType: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', background: 'var(--bg-surface)'
                    }}
                  >
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Start Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Jul 2022"
                    value={expForm.startDate}
                    onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>End Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Present, or May 2024"
                    disabled={expForm.isCurrent}
                    value={expForm.isCurrent ? 'Present' : expForm.endDate}
                    onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none',
                      backgroundColor: expForm.isCurrent ? 'var(--bg-canvas)' : 'var(--bg-surface)'
                    }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={expForm.isCurrent}
                    onChange={(e) => setExpForm({ ...expForm, isCurrent: e.target.checked, endDate: e.target.checked ? 'Present' : '' })}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--primary-black)' }}
                  />
                  <span>I currently work in this role</span>
                </label>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Key Responsibilities & Achievements</label>
                <textarea
                  rows={4}
                  placeholder="• Built and scaled core services...&#10;• Reduced latency by 30%...&#10;• Collaborated with design and QA..."
                  value={expForm.description}
                  onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Experience'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT EDUCATION ================= */}
      {(activeModal === 'add-edu' || activeModal === 'edit-edu') && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '560px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {activeModal === 'add-edu' ? 'Add Education' : 'Edit Education'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEducation}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Institution / University *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Institute of Technology"
                  value={eduForm.institution}
                  onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Degree *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bachelor of Technology, Master of Science"
                  value={eduForm.degree}
                  onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Field of Study / Major</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science & Engineering"
                  value={eduForm.fieldOfStudy}
                  onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Start Year</label>
                  <input
                    type="text"
                    placeholder="e.g. 2017"
                    value={eduForm.startDate}
                    onChange={(e) => setEduForm({ ...eduForm, startDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>End Year / Graduation</label>
                  <input
                    type="text"
                    placeholder="e.g. 2021"
                    value={eduForm.endDate}
                    onChange={(e) => setEduForm({ ...eduForm, endDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Grade / CGPA</label>
                <input
                  type="text"
                  placeholder="e.g. 8.8 CGPA or First Class"
                  value={eduForm.grade}
                  onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Education'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CERTIFICATION ================= */}
      {activeModal === 'add-cert' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '560px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Add Certification</h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveCertification}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Certification Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Certified Solutions Architect - Associate"
                  value={certForm.name}
                  onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Issuing Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon Web Services, Oracle, Google"
                  value={certForm.issuingOrganization}
                  onChange={(e) => setCertForm({ ...certForm, issuingOrganization: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Issue Date</label>
                  <input
                    type="text"
                    placeholder="e.g. May 2023"
                    value={certForm.issueDate}
                    onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Expiration Date</label>
                  <input
                    type="text"
                    placeholder="e.g. May 2026 or Does not expire"
                    value={certForm.expirationDate}
                    onChange={(e) => setCertForm({ ...certForm, expirationDate: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Credential ID</label>
                <input
                  type="text"
                  placeholder="e.g. AWS-PSA-12345"
                  value={certForm.credentialId}
                  onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Verification URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={certForm.credentialUrl}
                  onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Add Certificate'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT JOB PREFERENCES ================= */}
      {activeModal === 'edit-pref' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '560px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Edit Job Preferences</h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSavePreferences}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Desired Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Lead Full-Stack Engineer, Product Architect"
                  value={prefForm.desiredJobTitle}
                  onChange={(e) => setPrefForm({ ...prefForm, desiredJobTitle: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Employment Type</label>
                  <select
                    value={prefForm.desiredJobType}
                    onChange={(e) => setPrefForm({ ...prefForm, desiredJobType: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', background: 'var(--bg-surface)'
                    }}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Years of Experience</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={prefForm.yearsOfExperience}
                    onChange={(e) => setPrefForm({ ...prefForm, yearsOfExperience: Number(e.target.value) })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Target Compensation (Amount)</label>
                  <input
                    type="number"
                    placeholder="e.g. 2400000"
                    value={prefForm.expectedSalary}
                    onChange={(e) => setPrefForm({ ...prefForm, expectedSalary: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Currency</label>
                  <select
                    value={prefForm.expectedSalaryCurrency}
                    onChange={(e) => setPrefForm({ ...prefForm, expectedSalaryCurrency: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', background: 'var(--bg-surface)'
                    }}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>Notice Period / Availability</label>
                <select
                  value={prefForm.noticePeriod}
                  onChange={(e) => setPrefForm({ ...prefForm, noticePeriod: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none', background: 'var(--bg-surface)'
                  }}
                >
                  <option value="Immediate">Immediate (Currently Available)</option>
                  <option value="15 Days">15 Days</option>
                  <option value="30 Days">30 Days (1 Month)</option>
                  <option value="60 Days">60 Days (2 Months)</option>
                  <option value="90 Days">90 Days (3 Months)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT RESUME ================= */}
      {activeModal === 'upload-resume' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div className="card-white th-card-pad" style={{
            width: '100%',
            maxWidth: '520px',
            padding: '32px',
            position: 'relative',
            boxShadow: 'var(--shadow-modal)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {resumeModalData.id ? 'Edit Resume Details' : 'Upload New Resume'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="icon-btn" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveResumeSubmit}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  Resume Title / Label
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Full-Stack Engineer (2026)"
                  value={resumeModalData.title}
                  onChange={(e) => setResumeModalData({ ...resumeModalData, title: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              {!resumeModalData.id && (
                <>
                  {/* Hidden Real File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />

                  {/* Selected File Card or Drag & Drop Zone */}
                  {selectedFile ? (
                    <div style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-sm)',
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 180px' }}>
                        <div style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '8px',
                          background: '#16a34a',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          <FileText size={20} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: '#166534',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}>
                            {selectedFile.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#15803d' }}>
                            {Math.round(selectedFile.size / 1024)} KB • Ready to upload from local system
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#166534',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          flexShrink: 0,
                        }}
                      >
                        Change File
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleFileDrop}
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        padding: '30px 20px',
                        border: isDragging ? '2px dashed var(--primary-black)' : '2px dashed var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        textAlign: 'center',
                        marginBottom: '16px',
                        background: isDragging ? '#f8f9fa' : 'var(--bg-canvas)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <UploadCloud
                        size={32}
                        style={{
                          color: isDragging ? 'var(--primary-black)' : 'var(--text-muted)',
                          marginBottom: '10px'
                        }}
                      />
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary-black)', marginBottom: '4px' }}>
                        Click to select resume from your computer
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                        or drag & drop your file here
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Supports PDF, Word (.pdf, .doc, .docx) up to 25MB
                      </div>
                    </div>
                  )}
                </>
              )}

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: 'var(--text-main)',
                }}>
                  <input
                    type="checkbox"
                    checked={resumeModalData.isDefault}
                    onChange={(e) => setResumeModalData({ ...resumeModalData, isDefault: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: '#0c0d11', cursor: 'pointer' }}
                  />
                  <span>Make this my primary default resume for quick applications</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : (resumeModalData.id ? 'Save Changes' : 'Upload Resume')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


    </div>
  );
};
