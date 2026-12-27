import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CompanyProfilePage } from './pages/CompanyProfilePage';
import { WorkforceRequirementsPage } from './pages/WorkforceRequirementsPage';
import { CandidateProfilePage } from './pages/CandidateProfilePage';
import { JobFeedPage } from './pages/JobFeedPage';
import { ApplicationTrackerPage } from './pages/ApplicationTrackerPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { InternshipsPage } from './pages/InternshipsPage';
import { TrainingsPage } from './pages/TrainingsPage';
import { CoursesPage } from './pages/CoursesPage';

// Error Boundary to prevent blank screens on unexpected render issues
class ModuleErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Module Error Boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '48px 32px',
          maxWidth: '560px',
          margin: '40px auto',
          background: '#fff',
          borderRadius: '16px',
          border: '1px solid #fee2e2',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: '#fef2f2',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: '1.4rem',
            fontWeight: 700,
          }}>
            !
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111', margin: '0 0 8px 0' }}>
            Unable to Load Module
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#666', lineHeight: 1.5, margin: '0 0 16px 0' }}>
            {this.state.error?.message || 'An unexpected rendering error occurred while loading this view.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem', padding: '8px 16px' }}
            >
              Retry
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onReset) this.props.onReset();
              }}
              className="btn btn-primary"
              style={{ fontSize: '0.85rem', padding: '8px 18px' }}
            >
              Return to Find Jobs
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Helper to get default starting module based on role
const getDefaultViewForRole = (role) => {
  if (role === 'CANDIDATE') return 'job-feed';
  return 'dashboard';
};

// Whitelist permitted views per role to prevent unauthorized views & 403 API calls
const sanitizeViewForRole = (view, role) => {
  const defaultView = getDefaultViewForRole(role);
  if (!view) return defaultView;
  if (view === 'job-feed') return 'job-feed';

  if (role === 'CANDIDATE') {
    if ([
      'candidate-profile',
      'applications',
      'dashboard',
      'internships',
      'trainings',
      'courses'
    ].includes(view)) return view;
    return defaultView;
  }

  if (role === 'EMPLOYER') {
    if (['company-profile', 'workforce-requirements', 'dashboard'].includes(view)) return view;
    return defaultView;
  }

  if (role === 'ADMIN') {
    return view; // Admin has access to all views
  }

  return defaultView;
};

const AppContent = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [currentView, setCurrentView] = useState(() => getDefaultViewForRole(user?.role));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Set default view whenever user or user role changes (e.g. login, logout, role switch)
  useEffect(() => {
    setCurrentView(getDefaultViewForRole(user?.role));
    setMobileMenuOpen(false);
  }, [user?.id, user?.role, isAuthenticated]);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        backgroundColor: 'var(--bg-canvas)',
      }}>
        <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Initializing TalentHive...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Active view guaranteed to be permitted for current role
  const activeView = sanitizeViewForRole(currentView, user?.role);

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-canvas)',
      overflow: 'hidden',
    }}>
      <div
        className={`th-sidebar-backdrop ${mobileMenuOpen ? 'th-sidebar-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Professional Collapsible Left Sidebar */}
      <Sidebar
        currentView={activeView}
        onNavigate={(view) => {
          setCurrentView(sanitizeViewForRole(view, user?.role));
          setMobileMenuOpen(false);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Frame */}
      <div className="th-main-pane" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        height: '100vh',
        overflowY: 'auto',
      }}>
        {/* Clean Top Header (No module clutter!) */}
        <TopHeader
          currentView={activeView}
          onNavigate={(view) => setCurrentView(sanitizeViewForRole(view, user?.role))}
          onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)}
        />

        {/* View Component with Error Boundary */}
        <main style={{ flex: 1 }}>
          <ModuleErrorBoundary onReset={() => setCurrentView('job-feed')}>
            {activeView === 'candidate-profile' ? (
              <CandidateProfilePage onNavigateBack={() => setCurrentView('dashboard')} />
            ) : activeView === 'company-profile' ? (
              <CompanyProfilePage
                onNavigateBack={() => setCurrentView('dashboard')}
                onNavigateToRequirements={() => setCurrentView('workforce-requirements')}
              />
            ) : activeView === 'workforce-requirements' ? (
              <WorkforceRequirementsPage
                onNavigateBack={() => setCurrentView('dashboard')}
                onNavigateToCompanyProfile={() => setCurrentView('company-profile')}
              />
            ) : activeView === 'job-feed' ? (
              <JobFeedPage
                onNavigateToProfile={() => setCurrentView('candidate-profile')}
                onNavigateToApplications={() => setCurrentView('applications')}
              />
            ) : activeView === 'internships' ? (
              <InternshipsPage />
            ) : activeView === 'trainings' ? (
              <TrainingsPage />
            ) : activeView === 'courses' ? (
              <CoursesPage />
            ) : activeView === 'applications' ? (
              <ApplicationTrackerPage
                onNavigateBack={() => setCurrentView('dashboard')}
                onNavigateToJobFeed={() => setCurrentView('job-feed')}
              />
            ) : activeView === 'admin' ? (
              <AdminDashboardPage
                onNavigateBack={() => setCurrentView('dashboard')}
                onNavigateToRequirements={() => setCurrentView('workforce-requirements')}
              />
            ) : (
              <DashboardPage onNavigate={(view) => setCurrentView(sanitizeViewForRole(view, user?.role))} />
            )}
          </ModuleErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
