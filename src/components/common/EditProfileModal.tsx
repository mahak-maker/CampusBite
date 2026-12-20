import React, { useState, useEffect } from 'react';
import { X, UserCog, CheckCircle2, AlertCircle, Eye, EyeOff, Save, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../../services/authContext';
import { compressImageFile } from '../../utils/imageUpload';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Role-specific fields
  const [canteenName, setCanteenName] = useState('');
  const [campusLocation, setCampusLocation] = useState('');
  const [fssaiOrLicenseNo, setFssaiOrLicenseNo] = useState('');
  const [contactPerson, setContactPerson] = useState('');

  const [ngoName, setNgoName] = useState('');
  const [registrationNo, setRegistrationNo] = useState('');
  const [address, setAddress] = useState('');
  const [capacityMealsPerDay, setCapacityMealsPerDay] = useState('250');

  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [vehicleType, setVehicleType] = useState<'bicycle' | 'motorcycle' | 'car' | 'on_foot'>('bicycle');

  const [adminLevel, setAdminLevel] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (currentUser && isOpen) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setAvatarUrl(currentUser.avatarUrl || '');
      setNewPassword('');
      setErrorMsg('');
      setSuccessMsg('');

      setCanteenName(currentUser.canteenName || '');
      setCampusLocation(currentUser.campusLocation || '');
      setFssaiOrLicenseNo(currentUser.fssaiOrLicenseNo || '');
      setContactPerson(currentUser.contactPerson || '');

      setNgoName(currentUser.ngoName || '');
      setRegistrationNo(currentUser.registrationNo || '');
      setAddress(currentUser.address || '');
      setCapacityMealsPerDay(String(currentUser.capacityMealsPerDay || 250));

      setStudentId(currentUser.studentId || '');
      setDepartment(currentUser.department || '');
      setVehicleType(currentUser.vehicleType || 'bicycle');

      setAdminLevel(currentUser.adminLevel || '');
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 300, 0.82);
      setAvatarUrl(compressed);
      setErrorMsg('');
    } catch {
      setErrorMsg('Could not process selected image. Please choose a JPG or PNG file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Name, email, and phone number cannot be empty.');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    const updates: Record<string, any> = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      avatarUrl: avatarUrl || undefined,
    };

    if (newPassword.trim()) {
      updates.password = newPassword.trim();
    }

    if (currentUser.role === 'canteen') {
      updates.canteenName = canteenName.trim();
      updates.campusLocation = campusLocation.trim();
      updates.fssaiOrLicenseNo = fssaiOrLicenseNo.trim();
      updates.contactPerson = contactPerson.trim() || name.trim();
    } else if (currentUser.role === 'ngo') {
      updates.ngoName = ngoName.trim();
      updates.registrationNo = registrationNo.trim();
      updates.address = address.trim();
      updates.capacityMealsPerDay = parseInt(capacityMealsPerDay, 10) || 100;
    } else if (currentUser.role === 'volunteer') {
      updates.studentId = studentId.trim();
      updates.department = department.trim();
      updates.vehicleType = vehicleType;
    } else if (currentUser.role === 'admin') {
      updates.adminLevel = adminLevel.trim();
    }

    const res = updateProfile(updates);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        onClose();
      }, 900);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 my-8 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
              <UserCog className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 text-base">Edit Profile Information</h3>
              <p className="text-xs text-neutral-500">
                Update your {currentUser.role.toUpperCase()} account credentials & details
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {/* Profile Picture Upload */}
          <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-emerald-100 text-emerald-800 border-2 border-white shadow-sm flex items-center justify-center font-bold text-lg shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Profile avatar'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{(name || currentUser.name || 'U').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div>
                <div className="font-semibold text-neutral-900 text-xs">Profile Picture</div>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Upload a photo (JPG or PNG) to personalize your campus account.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label className="px-3 py-1.5 text-[11px] font-semibold text-emerald-700 bg-white border border-emerald-200 hover:bg-emerald-50 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-2xs">
                <Camera className="w-3.5 h-3.5" />
                <span>{avatarUrl ? 'Change' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  title="Remove profile photo"
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-neutral-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block font-medium text-neutral-700 mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-neutral-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block font-medium text-neutral-700 mb-1">
                New Password <span className="text-neutral-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="w-full pl-3 pr-9 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {currentUser.role === 'canteen' && (
            <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-3">
              <div className="font-semibold text-neutral-800 text-[11px] uppercase tracking-wider">
                Dining Facility Information
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Canteen / Hostel Name
                  </label>
                  <input
                    type="text"
                    required
                    value={canteenName}
                    onChange={(e) => setCanteenName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Campus Location
                  </label>
                  <input
                    type="text"
                    required
                    value={campusLocation}
                    onChange={(e) => setCampusLocation(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    FSSAI / License No
                  </label>
                  <input
                    type="text"
                    required
                    value={fssaiOrLicenseNo}
                    onChange={(e) => setFssaiOrLicenseNo(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {currentUser.role === 'ngo' && (
            <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-3">
              <div className="font-semibold text-neutral-800 text-[11px] uppercase tracking-wider">
                NGO & Distribution Details
              </div>
              <div>
                <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                  Organization Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={ngoName}
                  onChange={(e) => setNgoName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Registration / Tax ID
                  </label>
                  <input
                    type="text"
                    required
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Daily Meal Capacity
                  </label>
                  <input
                    type="number"
                    required
                    value={capacityMealsPerDay}
                    onChange={(e) => setCapacityMealsPerDay(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                  Distribution Center Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                />
              </div>
            </div>
          )}

          {currentUser.role === 'volunteer' && (
            <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-3">
              <div className="font-semibold text-neutral-800 text-[11px] uppercase tracking-wider">
                Student Courier Details
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Student ID
                  </label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                  Transit Mode
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as any)}
                  className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
                >
                  <option value="bicycle">Bicycle (Campus short range)</option>
                  <option value="motorcycle">Motorcycle / Scooter</option>
                  <option value="car">Car / Van (Large batch capacity)</option>
                  <option value="on_foot">On Foot (Hostel quad only)</option>
                </select>
              </div>
            </div>
          )}

          {currentUser.role === 'admin' && (
            <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/80">
              <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                Administrative Title / Designation
              </label>
              <input
                type="text"
                value={adminLevel}
                onChange={(e) => setAdminLevel(e.target.value)}
                className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg bg-white"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
