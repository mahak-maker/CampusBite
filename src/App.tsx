import React, { useState } from 'react';
import { AuthProvider, useAuth } from './services/authContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { FoodMarketplace } from './components/marketplace/FoodMarketplace';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CanteenDashboard } from './components/canteen/CanteenDashboard';
import { NgoDashboard } from './components/ngo/NgoDashboard';
import { VolunteerDashboard } from './components/volunteer/VolunteerDashboard';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { AuthModal } from './components/auth/AuthModal';
import { FeedbackModal } from './components/common/FeedbackModal';
import { EditProfileModal } from './components/common/EditProfileModal';
import { UserRole } from './types';

const MainApp: React.FC = () => {
  const { currentUser, isAuthenticated } = useAuth();
  // Start on landing page by default, or dashboard if already logged in
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'marketplace' | 'analytics'>(
    isAuthenticated ? 'dashboard' : 'landing'
  );
  const [dashboardTab, setDashboardTab] = useState<string>('verifications');

  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authDefaultRole, setAuthDefaultRole] = useState<UserRole>('ngo');
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);

  const handleOpenAuth = (mode: 'login' | 'register' = 'login', role: UserRole = 'ngo') => {
    setAuthMode(mode);
    setAuthDefaultRole(role);
    setAuthModalOpen(true);
  };

  const handleNavigateTab = (tab: string) => {
    setCurrentView('dashboard');
    setDashboardTab(tab);
  };

  // Render role dashboard based on current user's role
  const renderDashboard = () => {
    if (!isAuthenticated || !currentUser) {
      return (
        <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-2xl border border-neutral-200 text-center shadow-xs">
          <h2 className="text-lg font-bold text-neutral-900">Authentication Required</h2>
          <p className="text-xs text-neutral-500 mt-2">
            Please sign in to access your role-specific dashboard.
          </p>
          <button
            onClick={() => handleOpenAuth('login')}
            className="mt-6 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs"
          >
            Sign In Now
          </button>
        </div>
      );
    }

    switch (currentUser.role) {
      case 'admin':
        return (
          <AdminDashboard
            initialTab={dashboardTab}
            onOpenEditProfile={() => setEditProfileModalOpen(true)}
          />
        );
      case 'canteen':
        return <CanteenDashboard onOpenEditProfile={() => setEditProfileModalOpen(true)} />;
      case 'ngo':
        return (
          <NgoDashboard
            onNavigateToMarketplace={() => setCurrentView('marketplace')}
            onOpenFeedback={() => setFeedbackModalOpen(true)}
            onOpenEditProfile={() => setEditProfileModalOpen(true)}
          />
        );
      case 'volunteer':
        return <VolunteerDashboard onOpenEditProfile={() => setEditProfileModalOpen(true)} />;
      default:
        return <LandingPage onNavigate={setCurrentView} onOpenAuth={handleOpenAuth} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 selection:bg-emerald-500 selection:text-white">
      {/* Main Navigation Header */}
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenAuth={handleOpenAuth}
        onOpenFeedback={() => setFeedbackModalOpen(true)}
        onOpenEditProfile={() => setEditProfileModalOpen(true)}
        onNavigateTab={handleNavigateTab}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage onNavigate={setCurrentView} onOpenAuth={handleOpenAuth} />
        )}
        {currentView === 'marketplace' && (
          <FoodMarketplace
            onOpenAuth={handleOpenAuth}
            onNavigateToDashboard={() => setCurrentView('dashboard')}
          />
        )}
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'analytics' && <AnalyticsView />}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={setCurrentView}
        onOpenFeedback={() => setFeedbackModalOpen(true)}
        onOpenAuth={handleOpenAuth}
      />

      {/* Dedicated Role Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultMode={authMode}
        defaultRole={authDefaultRole}
        onLoginSuccess={() => setCurrentView('dashboard')}
      />

      <FeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
      />

      <EditProfileModal
        isOpen={editProfileModalOpen}
        onClose={() => setEditProfileModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
