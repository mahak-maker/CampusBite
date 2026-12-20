import React, { useState, useEffect } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  Shield,
  Utensils,
  HeartHandshake,
  Bike,
  Check,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  Camera,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import { UserRole } from '../../types';
import { compressImageFile } from '../../utils/imageUpload';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  defaultMode?: 'login' | 'register';
  onLoginSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'ngo',
  defaultMode = 'login',
  onLoginSuccess,
}) => {
  const { login, register } = useAuth();
  const [activePortal, setActivePortal] = useState<UserRole>(defaultRole);
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);

  // Common login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [adminSecurityPin, setAdminSecurityPin] = useState('9924-CB');

  // Registration fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regAvatarUrl, setRegAvatarUrl] = useState('');

  const [canteenName, setCanteenName] = useState('');
  const [campusLocation, setCampusLocation] = useState('');
  const [fssaiLicense, setFssaiLicense] = useState('');
  const [ngoName, setNgoName] = useState('');
  const [registrationNo, setRegistrationNo] = useState('');
  const [ngoAddress, setNgoAddress] = useState('');
  const [capacity, setCapacity] = useState('250');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [vehicleType, setVehicleType] = useState<'bicycle' | 'motorcycle' | 'car' | 'on_foot'>('bicycle');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (defaultRole) {
      setActivePortal(defaultRole);
      setMode(defaultRole === 'admin' ? 'login' : defaultMode);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [defaultRole, defaultMode, isOpen]);

  if (!isOpen) return null;

  const handlePortalChange = (portal: UserRole) => {
    setActivePortal(portal);
    setErrorMsg('');
    setSuccessMsg('');
    setLoginEmail('');
    setLoginPassword('');
    if (portal === 'admin' && mode === 'register') {
      setMode('login');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (activePortal === 'admin' && adminSecurityPin.trim() !== '9924-CB') {
      setErrorMsg('Invalid Admin Security Passcode! (Default demo key is 9924-CB)');
      return;
    }

    const res = login(loginEmail, loginPassword, activePortal);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        onClose();
        if (onLoginSuccess) onLoginSuccess();
      }, 650);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleRegAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 300, 0.82);
      setRegAvatarUrl(compressed);
      setErrorMsg('');
    } catch {
      setErrorMsg('Could not read the selected profile photo.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Please fill out all mandatory contact fields.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter carefully.');
      return;
    }

    const res = register({
      name: name.trim(),
      email: email.trim(),
      password: regPassword,
      avatarUrl: regAvatarUrl || undefined,
      phone: phone.trim(),
      role: activePortal,
      canteenName: activePortal === 'canteen' ? canteenName.trim() : undefined,
      campusLocation: activePortal === 'canteen' ? campusLocation.trim() : undefined,
      fssaiOrLicenseNo: activePortal === 'canteen' ? fssaiLicense.trim() : undefined,
      contactPerson: activePortal === 'canteen' ? name.trim() : undefined,
      ngoName: activePortal === 'ngo' ? ngoName.trim() : undefined,
      registrationNo: activePortal === 'ngo' ? registrationNo.trim() : undefined,
      address: activePortal === 'ngo' ? ngoAddress.trim() : undefined,
      capacityMealsPerDay: activePortal === 'ngo' ? parseInt(capacity, 10) || 100 : undefined,
      documentName: activePortal === 'ngo' ? `${ngoName.replace(/\s+/g, '_')}_License_Proof.pdf` : undefined,
      studentId: activePortal === 'volunteer' ? studentId.trim() : undefined,
      department: activePortal === 'volunteer' ? department.trim() : undefined,
      vehicleType: activePortal === 'volunteer' ? vehicleType : undefined,
      idProofDoc: activePortal === 'volunteer' ? `Student_ID_${studentId || 'Proof'}.pdf` : undefined,
    });

    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        onClose();
        if (onLoginSuccess) onLoginSuccess();
      }, 1000);
    } else {
      setErrorMsg(res.message);
    }
  };

  const fillSampleCredentials = () => {
    setErrorMsg('');
    setMode('login');
    switch (activePortal) {
      case 'admin':
        setLoginEmail('admin@campusbite.edu');
        setLoginPassword('adminSecure2026');
        setAdminSecurityPin('9924-CB');
        break;
      case 'ngo':
        setLoginEmail('contact@feedhope.org');
        setLoginPassword('ngoSecure2026');
        break;
      case 'canteen':
        setLoginEmail('canteen.central@campusbite.edu');
        setLoginPassword('canteen2026');
        break;
      case 'volunteer':
        setLoginEmail('rahul.sharma@campusbite.edu');
        setLoginPassword('volunteer2026');
        break;
    }
  };

  const getPortalTheme = () => {
    switch (activePortal) {
      case 'admin':
        return {
          title: 'Campus Administrator Console',
          subtitle: 'Sustainability Committee & Food Safety Authority',
          icon: Shield,
          badge: 'Restricted Clearance',
        };
      case 'ngo':
        return {
          title: 'NGO & Relief Partner Portal',
          subtitle: 'Shelters, Orphanages, Community Pantries & Food Banks',
          icon: HeartHandshake,
          badge: 'Beneficiary Access',
        };
      case 'canteen':
        return {
          title: 'Canteen & Hostel Dining Portal',
          subtitle: 'Campus Kitchens, Mess Facilities & Event Caterers',
          icon: Utensils,
          badge: 'Food Provider Access',
        };
      case 'volunteer':
        return {
          title: 'Student Volunteer Courier Portal',
          subtitle: 'Campus Food Rescue Dispatch & Transportation',
          icon: Bike,
          badge: 'Courier Network',
        };
    }
  };

  const theme = getPortalTheme();
  const Icon = theme.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-neutral-200 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Portal Switcher Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
          <div>
            <span className="text-[11px] font-semibold text-emerald-700 block">
              CampusBite Authentication
            </span>
            <div className="text-base font-extrabold text-neutral-900 tracking-tight">
              Select Your Designated Portal
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Dedicated Portal Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4">
          <button
            type="button"
            onClick={() => handlePortalChange('ngo')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              activePortal === 'ngo'
                ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-500/20'
                : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <HeartHandshake
              className={`w-4 h-4 mb-1.5 ${
                activePortal === 'ngo' ? 'text-blue-600' : 'text-neutral-500'
              }`}
            />
            <div className="font-bold text-xs text-neutral-900">NGO Portal</div>
            <div className="text-[11px] text-neutral-500 leading-tight">Charity / Shelter</div>
          </button>

          <button
            type="button"
            onClick={() => handlePortalChange('admin')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              activePortal === 'admin'
                ? 'border-purple-600 bg-purple-50/50 shadow-xs ring-1 ring-purple-500/20'
                : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <Shield
              className={`w-4 h-4 mb-1.5 ${
                activePortal === 'admin' ? 'text-purple-600' : 'text-neutral-500'
              }`}
            />
            <div className="font-bold text-xs text-neutral-900">Admin Portal</div>
            <div className="text-[11px] text-neutral-500 leading-tight">Faculty / Safety</div>
          </button>

          <button
            type="button"
            onClick={() => handlePortalChange('canteen')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              activePortal === 'canteen'
                ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-500/20'
                : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <Utensils
              className={`w-4 h-4 mb-1.5 ${
                activePortal === 'canteen' ? 'text-amber-600' : 'text-neutral-500'
              }`}
            />
            <div className="font-bold text-xs text-neutral-900">Canteen Portal</div>
            <div className="text-[11px] text-neutral-500 leading-tight">Hostel Mess</div>
          </button>

          <button
            type="button"
            onClick={() => handlePortalChange('volunteer')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              activePortal === 'volunteer'
                ? 'border-emerald-600 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-500/20'
                : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <Bike
              className={`w-4 h-4 mb-1.5 ${
                activePortal === 'volunteer' ? 'text-emerald-600' : 'text-neutral-500'
              }`}
            />
            <div className="font-bold text-xs text-neutral-900">Volunteer Portal</div>
            <div className="text-[11px] text-neutral-500 leading-tight">Student Courier</div>
          </button>
        </div>

        {/* Portal Branding Banner */}
        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 mb-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-900 shadow-2xs shrink-0">
              <Icon className="w-5 h-5 text-neutral-800" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-bold text-sm text-neutral-900">{theme.title}</h3>
                <span className="text-[11px] text-neutral-500">· {theme.badge}</span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">{theme.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={fillSampleCredentials}
            className="text-[11px] font-semibold text-emerald-700 bg-white hover:bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-neutral-200 transition-colors shrink-0 shadow-2xs whitespace-nowrap"
            title="Auto-fill sample credentials for quick evaluation"
          >
            Fill Sample Login
          </button>
        </div>

        {/* Mode Switcher Tabs (Sign In vs Register) */}
        {activePortal !== 'admin' && (
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-xl mb-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                mode === 'login'
                  ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                mode === 'register'
                  ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>
        )}

        {/* Error and Success banners */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                {activePortal === 'admin'
                  ? 'Administrator University Email'
                  : activePortal === 'ngo'
                  ? 'NGO Official Registered Email'
                  : activePortal === 'canteen'
                  ? 'Canteen / Hostel Dining Email'
                  : 'Student Volunteer Email'}
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={
                  activePortal === 'admin'
                    ? 'admin@campusbite.edu'
                    : activePortal === 'ngo'
                    ? 'contact@feedhope.org'
                    : activePortal === 'canteen'
                    ? 'canteen.central@campusbite.edu'
                    : 'rahul.sharma@campusbite.edu'
                }
                className="w-full text-xs px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-xs pl-3.5 pr-10 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {activePortal === 'admin' && (
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1 flex items-center justify-between">
                  <span>Administrative Security Key</span>
                  <span className="text-[11px] text-neutral-400 font-mono">Demo: 9924-CB</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={adminSecurityPin}
                    onChange={(e) => setAdminSecurityPin(e.target.value)}
                    placeholder="9924-CB"
                    className="w-full text-xs pl-9 pr-3.5 py-2.5 border border-neutral-300 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
                  />
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className={`w-full py-3 text-xs font-semibold text-white rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2 ${
                  activePortal === 'admin'
                    ? 'bg-purple-700 hover:bg-purple-800'
                    : activePortal === 'ngo'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : activePortal === 'canteen'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>
                  Sign In as {activePortal === 'admin' ? 'Sustainability Admin' : activePortal.toUpperCase()}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* REGISTRATION FORM WITH PASSWORD & PROFILE PHOTO */}
        {mode === 'register' && activePortal !== 'admin' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm border border-white shadow-2xs shrink-0">
                  {regAvatarUrl ? (
                    <img
                      src={regAvatarUrl}
                      alt="Profile preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{(name || activePortal).charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold text-neutral-800">
                    Profile Picture <span className="text-neutral-400 font-normal">(optional)</span>
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    Add a portrait or organization logo
                  </div>
                </div>
              </div>
              <label className="px-3 py-1.5 text-[11px] font-semibold text-emerald-700 bg-white border border-emerald-200 hover:bg-emerald-50 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                <span>{regAvatarUrl ? 'Change' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleRegAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Representative / Contact Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maria Gonzalez"
                  className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Official Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-2211"
                  className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Official Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="representative@organization.org"
                className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Create Password <span className="text-neutral-400 font-normal">(min 6 chars)</span>
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Enter strong password"
                    className="w-full text-xs pl-3 pr-9 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    aria-label="Toggle registration password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  >
                    {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* NGO Specific Fields */}
            {activePortal === 'ngo' && (
              <div className="p-3 bg-neutral-50 rounded-xl space-y-2.5 border border-neutral-200">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    NGO / Organization Registered Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={ngoName}
                    onChange={(e) => setNgoName(e.target.value)}
                    placeholder="e.g. Hope Community Relief Society"
                    className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      Registration / Tax ID No
                    </label>
                    <input
                      type="text"
                      required
                      value={registrationNo}
                      onChange={(e) => setRegistrationNo(e.target.value)}
                      placeholder="e.g. NGO-REG-8821"
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      Daily Meal Capacity
                    </label>
                    <input
                      type="number"
                      required
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      placeholder="250"
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Physical Distribution Center Address
                  </label>
                  <input
                    type="text"
                    required
                    value={ngoAddress}
                    onChange={(e) => setNgoAddress(e.target.value)}
                    placeholder="Physical shelter or distribution address"
                    className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
              </div>
            )}

            {/* Canteen Specific Fields */}
            {activePortal === 'canteen' && (
              <div className="p-3 bg-neutral-50 rounded-xl space-y-2.5 border border-neutral-200">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Canteen / Hostel / Dining Facility Name
                  </label>
                  <input
                    type="text"
                    required
                    value={canteenName}
                    onChange={(e) => setCanteenName(e.target.value)}
                    placeholder="e.g. East Campus Dining Hall"
                    className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      Campus Location / Building Bay
                    </label>
                    <input
                      type="text"
                      required
                      value={campusLocation}
                      onChange={(e) => setCampusLocation(e.target.value)}
                      placeholder="e.g. Student Center, Floor 1"
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      Food Safety / FSSAI License ID
                    </label>
                    <input
                      type="text"
                      required
                      value={fssaiLicense}
                      onChange={(e) => setFssaiLicense(e.target.value)}
                      placeholder="LIC-2026-XXXX"
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Volunteer Specific Fields */}
            {activePortal === 'volunteer' && (
              <div className="p-3 bg-neutral-50 rounded-xl space-y-2.5 border border-neutral-200">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      University Roll / Student ID
                    </label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. ENV-2025-091"
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                      Department / Major
                    </label>
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Sustainability Eng."
                      className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Primary Transit Mode
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as any)}
                    className="w-full text-xs px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  >
                    <option value="bicycle">Bicycle (Campus short range)</option>
                    <option value="motorcycle">Motorcycle / Scooter</option>
                    <option value="car">Car / Van (Large batch capacity)</option>
                    <option value="on_foot">On Foot (Hostel quad only)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
              >
                Create {activePortal.toUpperCase()} Account
              </button>
              <p className="text-[11px] text-neutral-400 text-center mt-2">
                All accounts are audited by campus food sustainability authorities before verification.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
