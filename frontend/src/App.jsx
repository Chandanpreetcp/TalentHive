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

// Whitelist permitted views per role to prevent unauthorized views & 403 API calls
const sanitizeViewForRole = (view, role) => {
  if (!view || view === 'dashboard') return 'dashboard';
  if (view === 'job-feed') return 'job-feed';

  if (role === 'CANDIDATE') {
    if (['candidate-profile', 'applications'].includes(view)) return view;
    return 'dashboard';
  }

  if (role === 'EMPLOYER') {
    if (['company-profile', 'workforce-requirements'].includes(view)) return view;
    return 'dashboard';
  }

  if (role === 'ADMIN') {
    return view; // Admin has access to all views
  }

  return 'dashboard';
};

const AppContent = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Reset to dashboard whenever user or user role changes (e.g. login, logout, role switch)
  useEffect(() => {
    setCurrentView('dashboard');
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
      {/* Professional Collapsible Left Sidebar */}
      <Sidebar
        currentView={activeView}
        onNavigate={(view) => setCurrentView(sanitizeViewForRole(view, user?.role))}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Workspace Frame */}
      <div style={{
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
        />

        {/* View Component */}
        <main style={{ flex: 1 }}>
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
