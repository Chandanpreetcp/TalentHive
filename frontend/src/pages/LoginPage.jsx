import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, ShieldCheck, User, Building2 } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setError('');
    if (role === 'CANDIDATE') {
      setEmail('aman.sharma@example.com');
      setPassword('Password123!');
    } else if (role === 'EMPLOYER') {
      setEmail('sarah.j@chanel.com');
      setPassword('Password123!');
    } else if (role === 'ADMIN') {
      setEmail('admin@talenthive.com');
      setPassword('Admin@2026!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both email and password');
      return;
    }

    setIsLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Invalid email or password';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 16px',
      backgroundColor: 'var(--bg-canvas)',
    }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <img
            src="/logo.png"
            alt="TalentHive Logo"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              objectFit: 'cover',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border-light)',
              marginBottom: '16px',
            }}
          />
          
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            letterSpacing: '-0.025em',
            margin: '0 0 6px 0',
          }}>
            TalentHive
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.86rem',
            margin: 0,
            lineHeight: 1.45,
          }}>
            Sign in to explore opportunities and manage workforce hiring.
          </p>
        </div>

        {/* Login White Card */}
        <div className="card-white" style={{
          padding: '36px 32px',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          border: '1px solid var(--border-light)',
        }}>
          
          {/* Quick Demo Role Selector */}
          <div style={{
            marginBottom: '24px',
            paddingBottom: '20px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <div style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--text-muted)',
              marginBottom: '10px',
              textAlign: 'center',
            }}>
              Quick Fill Demo Credentials
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { id: 'CANDIDATE', label: 'Candidate', icon: User },
                { id: 'EMPLOYER', label: 'Employer', icon: Building2 },
                { id: 'ADMIN', label: 'Admin', icon: ShieldCheck },
              ].map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleSelectRole(role.id)}
                    style={{
                      padding: '10px 8px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '5px',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected ? '1.5px solid var(--primary-black)' : '1px solid var(--border-light)',
                      background: isSelected ? 'var(--primary-black)' : 'var(--bg-surface)',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'var(--transition-fast)',
                      boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                    }}
                    title={`Fill ${role.label} credentials`}
                  >
                    <Icon size={16} />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="alert-box alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div style={{ fontWeight: 500 }}>{error}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '18px' }}>
              <label className="form-label" htmlFor="email-input">
                Email Address
              </label>
              <div className="input-wrapper" style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}>
                  <Mail size={18} />
                </div>
                <input
                  id="email-input"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSelectedRole(null);
                  }}
                  autoComplete="email"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 44px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-light)',
                    fontSize: '0.92rem',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    outline: 'none',
                    transition: 'var(--transition-fast)',
                  }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label" htmlFor="password-input">
                Password
              </label>
              <div className="input-wrapper" style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}>
                  <Lock size={18} />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSelectedRole(null);
                  }}
                  autoComplete="current-password"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 44px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-light)',
                    fontSize: '0.92rem',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    outline: 'none',
                    transition: 'var(--transition-fast)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '4px',
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '0.95rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner spinner-light" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
