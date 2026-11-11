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
      padding: '36px 16px',
      backgroundColor: 'var(--bg-canvas)',
    }}>
      <div style={{ width: '100%', maxWidth: '450px' }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <img
            src="/logo.png"
            alt="TalentHive Logo"
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '20px',
              objectFit: 'cover',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border-light)',
              marginBottom: '16px',
            }}
          />
          
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: 'var(--primary-black)',
            letterSpacing: '-0.03em',
            marginBottom: '6px',
          }}>
            TalentHive
          </h1>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'var(--primary-black)',
            margin: '0 0 6px 0',
          }}>
            Sign In
          </h2>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
            margin: 0,
          }}>
            Ready to take the next step? Sign in to explore opportunities and manage workforce hiring.
          </p>
        </div>

        {/* Login White Card */}
        <div className="card-white" style={{ padding: '36px 32px' }}>
          
          {/* Select Role to Fill Credentials */}
          <div style={{
            marginBottom: '26px',
            paddingBottom: '22px',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <div style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              marginBottom: '10px',
              textAlign: 'center',
            }}>
              Select Role to Fill Credentials:
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleSelectRole('CANDIDATE')}
                className={`filter-pill ${selectedRole === 'CANDIDATE' ? 'active' : ''}`}
                style={{
                  padding: '9px 8px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  border: '1px solid var(--border-light)',
                  cursor: 'pointer',
                }}
                title="Fill Candidate credentials"
              >
                <User size={15} />
                <span>Candidate</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRole('EMPLOYER')}
                className={`filter-pill ${selectedRole === 'EMPLOYER' ? 'active' : ''}`}
                style={{
                  padding: '9px 8px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  border: '1px solid var(--border-light)',
                  cursor: 'pointer',
                }}
                title="Fill Employer credentials"
              >
                <Building2 size={15} />
                <span>Employer</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRole('ADMIN')}
                className={`filter-pill ${selectedRole === 'ADMIN' ? 'active' : ''}`}
                style={{
                  padding: '9px 8px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  border: '1px solid var(--border-light)',
                  cursor: 'pointer',
                }}
                title="Fill Admin credentials"
              >
                <ShieldCheck size={15} />
                <span>Admin</span>
              </button>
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
            <div className="form-group">
              <label className="form-label" htmlFor="email-input">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  id="email-input"
                  type="email"
                  className="form-input"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSelectedRole(null);
                  }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" htmlFor="password-input" style={{ marginBottom: 0 }}>
                  Password
                </label>
              </div>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSelectedRole(null);
                  }}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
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
              style={{ width: '100%', padding: '14px', fontSize: '1rem', borderRadius: 'var(--radius-full)' }}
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
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
