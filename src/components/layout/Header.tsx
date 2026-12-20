import React, { useState } from 'react';
import {
  UtensilsCrossed,
  User,
  LogOut,
  MessageSquare,
  ShieldAlert,
  ChevronDown,
  LayoutDashboard,
  BarChart3,
  Store,
  Menu,
  X,
  UserCog,
} from 'lucide-react';
import { UserRole } from '../../types';
import { useAuth } from '../../services/authContext';
import { NotificationBell } from '../common/NotificationBell';

interface HeaderProps {
  currentView: 'landing' | 'dashboard' | 'marketplace' | 'analytics';
  onNavigate: (view: 'landing' | 'dashboard' | 'marketplace' | 'analytics') => void;
  onOpenAuth: (mode?: 'login' | 'register', role?: UserRole) => void;
  onOpenFeedback: () => void;
  onOpenEditProfile: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenAuth,
  onOpenFeedback,
  onOpenEditProfile,
  onNavigateTab,
}) => {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getRoleBadge = () => {
    if (!currentUser) return null;
    const roleColors: Record<string, string> = {
      admin: 'text-purple-700 bg-purple-50 border-purple-200',
      canteen: 'text-amber-700 bg-amber-50 border-amber-200',
      ngo: 'text-blue-700 bg-blue-50 border-blue-200',
      volunteer: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    };
    return (
      <span
        className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded border ${
          roleColors[currentUser.role] || 'text-neutral-700 bg-neutral-50 border-neutral-200'
        }`}
      >
        {currentUser.role}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-8 h-16">
        {/* Zone 1: Single text element wordmark */}
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left shrink-0 focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-neutral-900 whitespace-nowrap block leading-none">
              CampusBite
            </span>
            <span className="text-[10px] text-neutral-500 font-medium tracking-tight block">
              Food Rescue System
            </span>
          </div>
        </button>

        {/* Zone 2: 4-5 single-line clean text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600">
          <button
            onClick={() => onNavigate('landing')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 ${
              currentView === 'landing' ? 'text-emerald-700 font-semibold' : ''
            }`}
          >
            Overview
          </button>

          <button
            onClick={() => onNavigate('marketplace')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 flex items-center gap-1.5 ${
              currentView === 'marketplace' ? 'text-emerald-700 font-semibold' : ''
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Food Listings</span>
          </button>

          {isAuthenticated && (
            <button
              onClick={() => onNavigate('dashboard')}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 flex items-center gap-1.5 ${
                currentView === 'dashboard' ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>
                {currentUser?.role === 'admin'
                  ? 'Admin Portal'
                  : currentUser?.role === 'canteen'
                  ? 'Canteen Hub'
                  : currentUser?.role === 'ngo'
                  ? 'NGO Workspace'
                  : 'Volunteer Tasks'}
              </span>
            </button>
          )}

          <button
            onClick={() => onNavigate('analytics')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 flex items-center gap-1.5 ${
              currentView === 'analytics' ? 'text-emerald-700 font-semibold' : ''
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Campus Impact</span>
          </button>

          <button
            onClick={onOpenFeedback}
            className="transition-colors whitespace-nowrap shrink-0 hover:text-neutral-900 flex items-center gap-1.5 text-neutral-500 hover:text-neutral-800"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Feedback</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action & User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <NotificationBell onNavigateTab={onNavigateTab} />

              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center overflow-hidden border border-neutral-200">
                    {currentUser?.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      currentUser?.name.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="hidden sm:block text-left text-xs">
                    <div className="font-semibold text-neutral-900 leading-tight truncate max-w-[120px]">
                      {currentUser?.name}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      {currentUser?.role.toUpperCase()}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-neutral-200 py-1.5 z-50 animate-in fade-in duration-100">
                    <div className="px-4 py-2.5 border-b border-neutral-100">
                      <div className="text-xs font-semibold text-neutral-900">{currentUser?.name}</div>
                      <div className="text-[11px] text-neutral-500 truncate">{currentUser?.email}</div>
                      <div className="mt-2 flex items-center gap-2">
                        {getRoleBadge()}
                        <span className="text-[10px] text-neutral-500">
                          Status:{' '}
                          <span
                            className={
                              currentUser?.verificationStatus === 'approved'
                                ? 'text-emerald-600 font-semibold'
                                : 'text-amber-600 font-semibold'
                            }
                          >
                            {currentUser?.verificationStatus}
                          </span>
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onNavigate('dashboard');
                        setProfileOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 font-medium"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-neutral-400" />
                      Go to Role Dashboard
                    </button>

                    <button
                      onClick={() => {
                        onOpenEditProfile();
                        setProfileOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 font-medium"
                    >
                      <UserCog className="w-3.5 h-3.5 text-neutral-400" />
                      Edit Profile Info
                    </button>

                    <button
                      onClick={() => {
                        onOpenFeedback();
                        setProfileOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-neutral-400" />
                      Submit Feedback / Issue
                    </button>

                    <div className="border-t border-neutral-100 my-1"></div>

                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        onNavigate('landing');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Separate Portals Dropdown */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-900 border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Role Portals</span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-neutral-200 py-1.5 z-50 animate-in fade-in duration-100 text-xs">
                    <div className="px-3 py-2 text-[10px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-100">
                      Select Dedicated Login
                    </div>
                    <button
                      onClick={() => {
                        onOpenAuth('login', 'ngo');
                        setProfileOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-neutral-50 flex items-center justify-between font-medium text-neutral-800"
                    >
                      <span>NGO Partner Login</span>
                      <span className="text-[10px] text-blue-600 font-semibold">NGO</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenAuth('login', 'admin');
                        setProfileOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-neutral-50 flex items-center justify-between font-medium text-neutral-800"
                    >
                      <span>Admin Security Login</span>
                      <span className="text-[10px] text-purple-600 font-semibold">Admin</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenAuth('login', 'canteen');
                        setProfileOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-neutral-50 flex items-center justify-between font-medium text-neutral-800"
                    >
                      <span>Canteen Staff Login</span>
                      <span className="text-[10px] text-amber-600 font-semibold">Canteen</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenAuth('login', 'volunteer');
                        setProfileOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-neutral-50 flex items-center justify-between font-medium text-neutral-800"
                    >
                      <span>Volunteer Courier Login</span>
                      <span className="text-[10px] text-emerald-600 font-semibold">Volunteer</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => onOpenAuth('login', 'ngo')}
                className="px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register', 'ngo')}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs whitespace-nowrap shrink-0"
              >
                Join System
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-neutral-600 hover:text-neutral-900 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-3 space-y-2">
          <button
            onClick={() => {
              onNavigate('landing');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-medium text-neutral-700"
          >
            Overview
          </button>
          <button
            onClick={() => {
              onNavigate('marketplace');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-medium text-neutral-700"
          >
            Food Listings
          </button>
          {isAuthenticated && (
            <>
              <button
                onClick={() => {
                  onNavigate('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 text-sm font-medium text-emerald-700"
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  onOpenEditProfile();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 text-sm font-medium text-neutral-700"
              >
                Edit Profile Info
              </button>
            </>
          )}
          <button
            onClick={() => {
              onNavigate('analytics');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-medium text-neutral-700"
          >
            Campus Impact
          </button>
          <button
            onClick={() => {
              onOpenFeedback();
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm font-medium text-neutral-700"
          >
            Submit Feedback
          </button>
        </div>
      )}
    </header>
  );
};
