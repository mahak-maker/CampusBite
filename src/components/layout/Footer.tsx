import React from 'react';
import { UtensilsCrossed, ShieldCheck, Heart, Leaf, ExternalLink } from 'lucide-react';
import { UserRole } from '../../types';
import { useAuth } from '../../services/authContext';

interface FooterProps {
  onNavigate: (view: 'landing' | 'dashboard' | 'marketplace' | 'analytics') => void;
  onOpenFeedback: () => void;
  onOpenAuth: (mode?: 'login' | 'register', role?: UserRole) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenFeedback, onOpenAuth }) => {
  const { switchDemoRole } = useAuth();

  return (
    <footer className="bg-white border-t border-neutral-200 mt-20 text-neutral-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-neutral-200">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-neutral-900 tracking-tight">
                CampusBite
              </span>
            </div>
            <p className="text-neutral-500 text-xs leading-relaxed">
              University Campus Food Waste Management & Community Redistribution Platform. Bridging the gap between surplus cafeteria meals and local hunger relief.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-medium pt-1">
              <Leaf className="w-3.5 h-3.5" />
              <span>Zero Food Waste Campus Initiative</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <div className="font-semibold text-neutral-900 text-xs uppercase tracking-wider mb-3">
              Platform
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('marketplace')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Live Surplus Food Listings
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('analytics')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Environmental Impact Metrics
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('landing')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Redistribution Protocol & Safety
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenFeedback}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Grievance & Feedback Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Dedicated Role Portals */}
          <div>
            <div className="font-semibold text-neutral-900 text-xs uppercase tracking-wider mb-3">
              Role Access Portals
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onOpenAuth('login', 'ngo')}
                  className="hover:text-blue-600 transition-colors text-left"
                >
                  NGO Partner Login
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenAuth('login', 'admin')}
                  className="hover:text-purple-600 transition-colors text-left"
                >
                  Admin Security Console
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenAuth('login', 'canteen')}
                  className="hover:text-amber-600 transition-colors text-left"
                >
                  Canteen Staff Login
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenAuth('login', 'volunteer')}
                  className="hover:text-emerald-700 transition-colors text-left"
                >
                  Volunteer Courier Login
                </button>
              </li>
            </ul>
          </div>

          {/* Compliance & Academic Note */}
          <div>
            <div className="font-semibold text-neutral-900 text-xs uppercase tracking-wider mb-3">
              Academic Project
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
              <div className="font-medium text-neutral-800 text-[11px] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Software Engineering Capstone
              </div>
              <p className="text-[11px] text-neutral-500 leading-normal">
                Complies with University Dining Safety Regulations and Standard FSSAI/Good Samaritan Food Donation Guidelines.
              </p>
              <div className="text-[10px] text-neutral-400 font-mono">
                Session: Live Demonstration Build
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
          <div>
            © 2026 CampusBite System. Built for university campus food security and zero-waste sustainability.
          </div>
          <div className="flex items-center gap-4">
            <span>Verified Role-Based Access Control</span>
            <span>·</span>
            <span>Dual-OTP Handover Protocol</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
