import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CompanyProfilePage } from './pages/CompanyProfilePage';
import { WorkforceRequirementsPage } from './pages/WorkforceRequirementsPage';
import { CandidateProfilePage } from './pages/CandidateProfilePage';
import { JobFeedPage } from './pages/JobFeedPage';
import { ApplicationTrackerPage } from './pages/ApplicationTrackerPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppContent = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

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

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-canvas)' }}>
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onNavigateHome={() => setCurrentView('dashboard')}
      />
      <main style={{ flex: 1 }}>
        {currentView === 'candidate-profile' ? (
          <CandidateProfilePage onNavigateBack={() => setCurrentView('dashboard')} />
        ) : currentView === 'company-profile' ? (
          <CompanyProfilePage
            onNavigateBack={() => setCurrentView('dashboard')}
            onNavigateToRequirements={() => setCurrentView('workforce-requirements')}
          />
        ) : currentView === 'workforce-requirements' ? (
          <WorkforceRequirementsPage
            onNavigateBack={() => setCurrentView('dashboard')}
            onNavigateToCompanyProfile={() => setCurrentView('company-profile')}
          />
        ) : currentView === 'job-feed' ? (
          <JobFeedPage
            onNavigateToProfile={() => setCurrentView('candidate-profile')}
            onNavigateToApplications={() => setCurrentView('applications')}
          />
        ) : currentView === 'applications' ? (
          <ApplicationTrackerPage
            onNavigateBack={() => setCurrentView('dashboard')}
            onNavigateToJobFeed={() => setCurrentView('job-feed')}
          />
        ) : currentView === 'admin' ? (
          <AdminDashboardPage
            onNavigateBack={() => setCurrentView('dashboard')}
          />
        ) : (
          <DashboardPage onNavigate={setCurrentView} />
        )}
      </main>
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
