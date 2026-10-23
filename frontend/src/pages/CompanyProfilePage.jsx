import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { companyProfileApi } from '../api/companyProfileApi';
import {
  Building2, Globe, Mail, Phone, MapPin, Users,
  ArrowLeft, Edit3, Save, CheckCircle, AlertCircle,
  ExternalLink, Sparkles, Image, Briefcase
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

export const CompanyProfilePage = ({ onNavigateBack }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await companyProfileApi.getProfile();
      if (response && response.data) {
        setProfile(response.data);
        populateFormData(response.data);
        setIsEditing(false);
      } else {
        // No profile found yet -> open creation form
        setProfile(null);
        setIsEditing(true);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
        setIsEditing(true);
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to load company profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const populateFormData = (data) => {
    setFormData({
      companyName: data.companyName || '',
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

    if (!formData.companyName.trim()) {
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
        companyName: formData.companyName.trim(),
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
        // Update existing profile
        response = await companyProfileApi.updateProfile(payload);
        setSuccessMessage('Company profile updated successfully!');
      } else {
        // Create new profile
        response = await companyProfileApi.createProfile(payload);
        setSuccessMessage('Company profile created successfully!');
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
    } else {
      if (onNavigateBack) {
        onNavigateBack();
      }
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
    <div style={{
      maxWidth: '960px',
      margin: '0 auto',
      padding: '36px 20px 80px',
      width: '100%',
    }}>
      
      {/* Top Navigation Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '28px',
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
          <span>Back to Dashboard</span>
        </button>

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
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="alert-box alert-success" style={{ marginBottom: '24px' }}>
          <CheckCircle size={18} style={{ flexShrink: 0 }} />
          <div>{successMessage}</div>
        </div>
      )}

      {error && (
        <div className="alert-box alert-error" style={{ marginBottom: '24px' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <div>{error}</div>
        </div>
      )}

      {/* ============================================================ */}
      {/* VIEW MODE                                                    */}
      {/* ============================================================ */}
      {!isEditing && profile ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Company Hero Card */}
          <div className="card-white" style={{ padding: '36px' }}>
            <div style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: '24px',
              flexWrap: 'wrap',
            }}>
              {/* Logo / Monogram */}
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt={`${profile.companyName} logo`}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                  style={{
                    width: '88px',
                    height: '88px',
                    borderRadius: '20px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  }}
                />
              ) : null}

              <div
                style={{
                  width: '88px',
                  height: '88px',
                  borderRadius: '20px',
                  background: 'var(--primary-black)',
                  color: '#ffffff',
                  display: profile.logoUrl ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                  flexShrink: 0,
                }}
              >
                {profile.companyName ? profile.companyName.charAt(0).toUpperCase() : 'C'}
              </div>

              {/* Title & Metadata */}
              <div style={{ flex: 1, minWidth: '260px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <h1 style={{
                    fontSize: '1.85rem',
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    color: 'var(--primary-black)',
                    margin: 0,
                  }}>
                    {profile.companyName}
                  </h1>
                  <span className="badge-role" style={{ fontSize: '0.72rem', padding: '3px 10px' }}>
                    Verified Employer
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.8rem',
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
                    fontSize: '0.8rem',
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
                  gap: '20px',
                  flexWrap: 'wrap',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  paddingTop: '12px',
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

          {/* Description & Overview */}
          <div className="card-white" style={{ padding: '32px' }}>
            <h2 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: 'var(--primary-black)',
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <Building2 size={18} />
              <span>Company Description & Overview</span>
            </h2>

            <p style={{
              fontSize: '0.92rem',
              lineHeight: 1.7,
              color: 'var(--text-main)',
              whiteSpace: 'pre-wrap',
              margin: 0,
            }}>
              {profile.description || 'No company description provided yet. Click "Edit Profile" to add an overview for prospective talent.'}
            </p>
          </div>

          {/* Contact & Location Details Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
          }}>
            {/* Office Location Card */}
            <div className="card-white" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                  <MapPin size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Primary Office Location</h3>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {profile.officeLocation}
              </div>
            </div>

            {/* Contact Email Card */}
            <div className="card-white" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                  <Mail size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Official Contact Email</h3>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {profile.contactEmail ? (
                  <a href={`mailto:${profile.contactEmail}`} style={{ color: 'var(--primary-black)', textDecoration: 'none' }}>
                    {profile.contactEmail}
                  </a>
                ) : (
                  'Not specified'
                )}
              </div>
            </div>

            {/* Direct Phone Card */}
            <div className="card-white" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div className="icon-btn" style={{ width: '36px', height: '36px', borderRadius: '10px' }}>
                  <Phone size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Contact Phone</h3>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {profile.contactPhone || 'Not specified'}
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* ============================================================ */
        /* EDIT / CREATE FORM MODE                                      */
        /* ============================================================ */
        <div className="card-white" style={{ padding: '36px 32px' }}>
          
          {/* Form Header */}
          <div style={{
            paddingBottom: '20px',
            marginBottom: '26px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: 'var(--primary-black)',
              letterSpacing: '-0.02em',
              marginBottom: '6px',
            }}>
              {profile ? 'Edit Company Profile & Branding' : 'Create Company Profile & Branding'}
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Provide accurate organization information to represent your brand to job seekers across TalentHive.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* Grid Row 1: Company Name & Logo URL */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="companyName">
                  Company Name <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <div className="input-wrapper">
                  <Building2 size={18} className="input-icon" />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Acme Innovations Corp"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="logoUrl">
                  Company Logo URL (Optional)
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="industry">
                  Industry <span style={{ color: 'var(--accent-red)' }}>*</span>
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
                  Company Size <span style={{ color: 'var(--accent-red)' }}>*</span>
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="officeLocation">
                  Primary Office Location <span style={{ color: 'var(--accent-red)' }}>*</span>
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
                  Official Website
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="contactEmail">
                  Hiring & Contact Email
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
                  Contact Phone Number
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
                Company Description & Culture
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                className="form-input"
                style={{ resize: 'vertical', lineHeight: 1.5 }}
                placeholder="Share your company mission, culture, products, and what makes working at your organization unique..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {/* Form Actions */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              paddingTop: '20px',
              borderTop: '1px solid var(--border-light)',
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
                    <span>{profile ? 'Save Changes' : 'Create Company Profile'}</span>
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
