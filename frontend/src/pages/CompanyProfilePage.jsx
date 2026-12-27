import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { companyProfileApi } from '../api/companyProfileApi';
import { workforceRequirementApi } from '../api/workforceRequirementApi';
import {
  Building2, Globe, Mail, Phone, MapPin, Users,
  ArrowLeft, Edit3, Save, AlertCircle,
  ExternalLink, Image, Briefcase, Plus,
  CheckCircle2, ChevronRight
} from 'lucide-react';

const INDUSTRY_OPTIONS = [
  'Technology & Software',
  'Fashion & Luxury',
  'Financial Services & Banking',
  'Healthcare & Life Sciences',
  'E-Commerce & Retail',
  'Manufacturing & Industrial',
  'Media, Advertising & Entertainment',
  'Education & EdTech',
  'Consulting & Professional Services',
  'Logistics, Supply Chain & Transport',
  'Hospitality, Travel & Leisure',
  'Real Estate & Construction',
];

const COMPANY_SIZE_OPTIONS = [
  '1-10 employees (Startup)',
  '11-50 employees (Early Stage)',
  '51-200 employees (Mid-Sized)',
  '201-500 employees (Growth Stage)',
  '501-1000 employees (Large Enterprise)',
  '1000+ employees (Global Corporation)',
];

export const CompanyProfilePage = ({ onNavigateBack, onNavigateToRequirements }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [profile, setProfile] = useState(null);
  const [openJobs, setOpenJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'jobs'

  const [formData, setFormData] = useState({
    companyName: '',
    logoUrl: '',
    industry: 'Technology & Software',
    companySize: '51-200 employees (Mid-Sized)',
    description: '',
    officeLocation: '',
    website: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
  });

  useEffect(() => {
    fetchProfileAndJobs();
  }, []);

  const fetchProfileAndJobs = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Company Profile
      try {
        const response = await companyProfileApi.getProfile();
        if (response && response.data) {
          setProfile(response.data);
          populateFormData(response.data);
          setIsEditing(false);
        } else {
          setProfile(null);
          setIsEditing(true);
        }
      } catch (profErr) {
        if (profErr.response?.status === 404) {
          setProfile(null);
          setIsEditing(true);
        } else {
          throw profErr;
        }
      }

      // 2. Fetch Active Postings from this company
      try {
        const jobsRes = await workforceRequirementApi.getRequirements();
        if (jobsRes && jobsRes.data && Array.isArray(jobsRes.data)) {
          setOpenJobs(jobsRes.data.filter(j => j.status === 'POSTED' || j.status === 'ACTIVE'));
        }
      } catch (jobsErr) {
        console.warn('Jobs fetch notice:', jobsErr);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load company profile');
    } finally {
      setLoading(false);
    }
  };

  const populateFormData = (data) => {
    setFormData({
      companyName: isAdmin ? 'TalentHive' : (data.companyName || ''),
      logoUrl: data.logoUrl || '',
      industry: data.industry || 'Technology & Software',
      companySize: data.companySize || '51-200 employees (Mid-Sized)',
      description: data.description || '',
      officeLocation: data.officeLocation || '',
      website: data.website || '',
      contactEmail: data.contactEmail || user?.email || '',
      contactPhone: data.contactPhone || user?.phone || '',
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const resolvedName = isAdmin ? 'TalentHive' : formData.companyName.trim();
    if (!resolvedName) {
      setError('Company name is required');
      return;
    }
    if (!formData.officeLocation.trim()) {
      setError('Office location is required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        companyName: resolvedName,
        logoUrl: formData.logoUrl.trim() || null,
        industry: formData.industry,
        companySize: formData.companySize,
        description: formData.description.trim() || null,
        officeLocation: formData.officeLocation.trim(),
        website: formData.website.trim() || null,
        contactEmail: formData.contactEmail.trim() || null,
        contactPhone: formData.contactPhone.trim() || null,
      };

      let response;
      if (profile && profile.id) {
        response = await companyProfileApi.updateProfile(payload);
        setSuccessMessage(isAdmin ? 'TalentHive platform profile updated successfully!' : 'Company profile updated successfully!');
      } else {
        response = await companyProfileApi.createProfile(payload);
        setSuccessMessage(isAdmin ? 'TalentHive platform profile created successfully!' : 'Company profile created successfully!');
      }

      if (response && response.data) {
        setProfile(response.data);
        populateFormData(response.data);
        setIsEditing(false);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save company profile';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      populateFormData(profile);
      setIsEditing(false);
      setError('');
    } else if (onNavigateBack) {
      onNavigateBack();
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
      }}>
        <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading company profile...</span>
      </div>
    );
  }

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
      
      {/* Top Bar: Navigation & Quick Actions */}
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
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            fontSize: '0.85rem',
            borderRadius: 'var(--radius-full)',
          }}
        >
          <ArrowLeft size={16} />
          <span>Dashboard</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {profile && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                fontSize: '0.85rem',
                borderRadius: 'var(--radius-full)',
              }}
            >
              <Edit3 size={15} />
              <span>Edit Company Info</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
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

      {/* ============================================================ */}
      {/* VIEW MODE: INDEED-STYLE COMPANY PAGE                         */}
      {/* ============================================================ */}
      {!isEditing && profile ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Main Hero Header Card */}
          <div className="card-white th-card-pad" style={{
            padding: '36px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: '24px',
              flexWrap: 'wrap',
            }}>
              
              {/* Logo / Monogram Avatar */}
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt={`${profile.companyName} logo`}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                  }}
                  style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '16px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
                  }}
                />
              ) : null}

              <div
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '16px',
                  background: 'var(--primary-black)',
                  color: '#ffffff',
                  display: profile.logoUrl ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                  flexShrink: 0,
                }}
              >
                {profile.companyName ? profile.companyName.charAt(0).toUpperCase() : 'C'}
              </div>

              {/* Title & Metadata */}
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    letterSpacing: '-0.035em',
                    color: 'var(--primary-black)',
                    margin: 0,
                  }}>
                    {profile.companyName}
                  </h1>

                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--primary-black)',
                  }}>
                    <CheckCircle2 size={13} color="var(--accent-green)" />
                    <span>Verified Employer</span>
                  </span>
                </div>

                {/* Industry & Size Pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--text-main)',
                  }}>
                    <Briefcase size={14} />
                    <span>{profile.industry}</span>
                  </span>

                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--text-main)',
                  }}>
                    <Users size={14} />
                    <span>{profile.companySize}</span>
                  </span>
                </div>

                {/* Quick Info Bar */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  flexWrap: 'wrap',
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  paddingTop: '14px',
                  borderTop: '1px solid var(--border-light)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={15} color="var(--primary-black)" />
                    <span>{profile.officeLocation}</span>
                  </div>

                  {profile.website && (
                    <a
                      href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'var(--primary-black)',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      <Globe size={15} />
                      <span>{profile.website.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Indeed-Style Sub-Navigation Tabs */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '2px',
          }}>
            <button
              onClick={() => setActiveTab('overview')}
              style={{
                border: 'none',
                background: 'transparent',
                padding: '10px 18px',
                fontSize: '0.92rem',
                fontWeight: 700,
                color: activeTab === 'overview' ? 'var(--primary-black)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'overview' ? '2.5px solid var(--primary-black)' : '2.5px solid transparent',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
            >
              About & Overview
            </button>

            <button
              onClick={() => setActiveTab('jobs')}
              style={{
                border: 'none',
                background: 'transparent',
                padding: '10px 18px',
                fontSize: '0.92rem',
                fontWeight: 700,
                color: activeTab === 'jobs' ? 'var(--primary-black)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'jobs' ? '2.5px solid var(--primary-black)' : '2.5px solid transparent',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>Open Positions</span>
              <span style={{
                background: activeTab === 'jobs' ? 'var(--primary-black)' : 'var(--bg-canvas)',
                color: activeTab === 'jobs' ? '#ffffff' : 'var(--text-secondary)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem',
                fontWeight: 800,
                border: '1px solid var(--border-light)',
              }}>
                {openJobs.length}
              </span>
            </button>
          </div>

          {/* TAB 1: ABOUT & OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Description Card */}
              <div className="card-white th-card-pad" style={{ padding: '32px' }}>
                <h2 style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--primary-black)',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <Building2 size={18} />
                  <span>About {profile.companyName}</span>
                </h2>

                <p style={{
                  fontSize: '0.94rem',
                  lineHeight: 1.75,
                  color: 'var(--text-main)',
                  whiteSpace: 'pre-wrap',
                  margin: 0,
                }}>
                  {profile.description || 'No detailed company description provided yet. Click "Edit Company Info" to articulate your company culture, mission, and products to attract premier candidates.'}
                </p>
              </div>

              {/* Company Snapshot Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '20px',
              }}>
                {/* Office Location Card */}
                <div className="card-white" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                      <MapPin size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Headquarters</div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Office Location</h3>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {profile.officeLocation}
                  </div>
                </div>

                {/* Contact Email Card */}
                <div className="card-white" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                      <Mail size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Recruiting Contact</div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Official Email</h3>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {profile.contactEmail ? (
                      <a href={`mailto:${profile.contactEmail}`} style={{ color: 'var(--primary-black)', textDecoration: 'none' }}>
                        {profile.contactEmail}
                      </a>
                    ) : (
                      'Not specified'
                    )}
                  </div>
                </div>

                {/* Phone Card */}
                <div className="card-white" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                      <Phone size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Direct Line</div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Contact Phone</h3>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {profile.contactPhone || 'Not specified'}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: OPEN POSITIONS */}
          {activeTab === 'jobs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {openJobs.length === 0 ? (
                <div className="card-white" style={{
                  padding: '48px 24px',
                  textAlign: 'center',
                }}>
                  <Briefcase size={36} color="var(--text-muted)" style={{ margin: '0 auto 14px' }} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>No active postings right now</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 20px' }}>
                    You haven't published any open workforce requirements yet. Post your first opening to attract candidates.
                  </p>
                  {onNavigateToRequirements && (
                    <button
                      onClick={onNavigateToRequirements}
                      className="btn btn-primary"
                      style={{ padding: '9px 20px', fontSize: '0.85rem' }}
                    >
                      <Plus size={15} />
                      <span>Create Job Opening</span>
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {openJobs.map((job) => (
                    <div
                      key={job.id}
                      className="card-white th-card-pad"
                      style={{
                        padding: '24px 28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '16px',
                        transition: 'var(--transition)',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--primary-black)' }}>
                            {job.title}
                          </h3>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--accent-green-subtle)',
                            color: 'var(--accent-green)',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                          }}>
                            Active
                          </span>
                        </div>

                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          fontSize: '0.82rem',
                          color: 'var(--text-secondary)',
                          flexWrap: 'wrap',
                        }}>
                          <span>{job.department}</span>
                          <span>•</span>
                          <span>{job.opportunityType}</span>
                          <span>•</span>
                          <span>{job.openings} {job.openings === 1 ? 'opening' : 'openings'}</span>
                        </div>
                      </div>

                      {onNavigateToRequirements && (
                        <button
                          onClick={onNavigateToRequirements}
                          className="btn btn-secondary"
                          style={{ padding: '7px 16px', fontSize: '0.82rem' }}
                        >
                          <span>Manage Opening</span>
                          <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      ) : (
        /* ============================================================ */
        /* EDIT / CREATE FORM MODE (INDEED MINIMAL AESTHETIC)            */
        /* ============================================================ */
        <div className="card-white th-card-pad" style={{ padding: '36px 32px' }}>
          
          {/* Form Header */}
          <div style={{
            paddingBottom: '20px',
            marginBottom: '26px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <h1 style={{
              fontSize: '1.6rem',
              fontWeight: 800,
              color: 'var(--primary-black)',
              letterSpacing: '-0.025em',
              marginBottom: '6px',
            }}>
              {profile ? 'Edit Company Information' : 'Setup Company Brand Page'}
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Accurately describe your organization so job seekers can learn about your culture, leadership, and opportunities.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* Grid Row 1: Company Name & Logo URL */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '6px' }}>
                  <label className="form-label" htmlFor="companyName" style={{ marginBottom: 0 }}>
                    {isAdmin ? 'Platform Entity Name' : 'Company Name'} <span style={{ color: 'var(--accent-red)' }}>*</span>
                  </label>
                  {isAdmin && (
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--primary-black)',
                      color: '#ffffff',
                    }}>
                      Platform Fixed (TalentHive)
                    </span>
                  )}
                </div>
                <div className="input-wrapper">
                  <Building2 size={18} className="input-icon" />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Acme Innovations Corp"
                    value={isAdmin ? 'TalentHive' : formData.companyName}
                    onChange={handleChange}
                    disabled={isAdmin}
                    style={isAdmin ? { background: 'var(--bg-canvas)', cursor: 'not-allowed', fontWeight: 700 } : {}}
                    required
                  />
                </div>
                {isAdmin && (
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    The company name for administrator accounts is permanently fixed as <strong>TalentHive</strong>. You can customize the platform logo, overview, support contacts, and location below.
                  </span>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="logoUrl">
                  Logo URL (Optional)
                </label>
                <div className="input-wrapper">
                  <Image size={18} className="input-icon" />
                  <input
                    id="logoUrl"
                    name="logoUrl"
                    type="url"
                    className="form-input"
                    placeholder="https://example.com/logo.png"
                    value={formData.logoUrl}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Grid Row 2: Industry & Company Size */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="industry">
                  Industry Sector <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <div className="input-wrapper">
                  <Briefcase size={18} className="input-icon" />
                  <select
                    id="industry"
                    name="industry"
                    className="form-input"
                    value={formData.industry}
                    onChange={handleChange}
                    required
                  >
                    {INDUSTRY_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="companySize">
                  Team Size <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <div className="input-wrapper">
                  <Users size={18} className="input-icon" />
                  <select
                    id="companySize"
                    name="companySize"
                    className="form-input"
                    value={formData.companySize}
                    onChange={handleChange}
                    required
                  >
                    {COMPANY_SIZE_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Grid Row 3: Office Location & Website */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="officeLocation">
                  Primary Headquarters Location <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input
                    id="officeLocation"
                    name="officeLocation"
                    type="text"
                    className="form-input"
                    placeholder="e.g. London, United Kingdom"
                    value={formData.officeLocation}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="website">
                  Website URL
                </label>
                <div className="input-wrapper">
                  <Globe size={18} className="input-icon" />
                  <input
                    id="website"
                    name="website"
                    type="url"
                    className="form-input"
                    placeholder="https://company.com"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Grid Row 4: Contact Email & Phone */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="contactEmail">
                  Recruiting / Contact Email
                </label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    className="form-input"
                    placeholder="careers@company.com"
                    value={formData.contactEmail}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="contactPhone">
                  Phone Number
                </label>
                <div className="input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input
                    id="contactPhone"
                    name="contactPhone"
                    type="text"
                    className="form-input"
                    placeholder="+1 (555) 019-2834"
                    value={formData.contactPhone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Description Textarea */}
            <div className="form-group" style={{ marginBottom: '32px' }}>
              <label className="form-label" htmlFor="description">
                Company Description & Culture Overview
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                className="form-input"
                style={{ resize: 'vertical', lineHeight: 1.6 }}
                placeholder="Share your company mission, working environment, values, and why talented people thrive on your team..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {/* Actions */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              paddingTop: '20px',
              borderTop: '1px solid var(--border-light)',
              flexWrap: 'wrap',
            }}>
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
                style={{ padding: '10px 22px', borderRadius: 'var(--radius-full)' }}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  padding: '10px 26px',
                  borderRadius: 'var(--radius-full)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner spinner-light" style={{ width: '16px', height: '16px' }} />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>{profile ? 'Save Changes' : 'Create Company Page'}</span>
                  </>
                )}
              </button>
            </div>

          </form>

        </div>
      )}

    </div>
  );
};

export default CompanyProfilePage;
