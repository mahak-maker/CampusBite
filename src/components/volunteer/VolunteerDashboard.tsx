import React, { useState, useEffect } from 'react';
import {
  Bike,
  CheckCircle2,
  MapPin,
  KeyRound,
  Check,
  Navigation,
  Phone,
  UserCog,
  Camera,
  Award,
  X,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import {
  getRequests,
  confirmPickupWithOtp,
  confirmDeliveryWithOtp,
  updateVolunteerAvailability,
  subscribeToStore,
} from '../../services/storage';
import { FoodRequest } from '../../types';
import { compressImageFile } from '../../utils/imageUpload';
import confetti from 'canvas-confetti';

interface VolunteerDashboardProps {
  onOpenEditProfile?: () => void;
}

export const VolunteerDashboard: React.FC<VolunteerDashboardProps> = ({ onOpenEditProfile }) => {
  const { currentUser, refreshUser } = useAuth();
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [availability, setAvailability] = useState<'available' | 'busy' | 'offline'>(
    currentUser?.availability || 'available'
  );

  // Pickup OTP Modal
  const [pickupOtpModalOpen, setPickupOtpModalOpen] = useState(false);
  const [enteredPickupOtp, setEnteredPickupOtp] = useState('');
  const [pickupOtpError, setPickupOtpError] = useState('');
  const [pickupProofUrl, setPickupProofUrl] = useState(
    '/src/assets/images/volunteer_campus_delivery_1793810750858.jpg'
  );

  // Delivery OTP Modal
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState(false);

  // Delivery Confirmation Banner
  const [deliveryNotice, setDeliveryNotice] = useState<string | null>(null);

  // Certificate Modal (interesting campus feature)
  const [certificateOpen, setCertificateOpen] = useState(false);

  const reloadData = () => {
    if (currentUser) {
      const myReqs = getRequests().filter((r) => r.assignedVolunteerId === currentUser.id);
      setRequests(myReqs);
      if (currentUser.availability) {
        setAvailability(currentUser.availability);
      }
    }
  };

  useEffect(() => {
    reloadData();
    const unsub = subscribeToStore(reloadData);
    return unsub;
  }, [currentUser]);

  const handleToggleAvailability = (status: 'available' | 'busy' | 'offline') => {
    if (!currentUser) return;
    setAvailability(status);
    updateVolunteerAvailability(currentUser.id, status);
    refreshUser();
  };

  const currentTask = requests.find(
    (r) => r.status === 'volunteer_assigned' || r.status === 'in_transit'
  );
  const pastDeliveries = requests.filter((r) => r.status === 'delivered');

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640, 0.8);
      setPickupProofUrl(compressed);
    } catch {
      setPickupOtpError('Could not read uploaded handover photo.');
    }
  };

  // Handle Canteen Pickup OTP Verification
  const handleVerifyPickupOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTask || !currentUser) return;
    setPickupOtpError('');

    const res = confirmPickupWithOtp(
      currentTask.id,
      currentUser.id,
      enteredPickupOtp,
      pickupProofUrl
    );

    if (res.success) {
      confetti({
        particleCount: 45,
        spread: 50,
        origin: { y: 0.6 },
      });
      setPickupOtpModalOpen(false);
      setEnteredPickupOtp('');
    } else {
      setPickupOtpError(res.message);
    }
  };

  // Handle NGO Delivery OTP Confirmation
  const handleVerifyDeliveryOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTask) return;
    setOtpError('');

    const deliveredBatchTitle = currentTask.listingTitle;
    const deliveredNgoName = currentTask.ngoName;
    const res = confirmDeliveryWithOtp(currentTask.id, enteredOtp);
    if (res.success) {
      setOtpSuccess(true);
      refreshUser();
      setDeliveryNotice(
        `Delivered! "${deliveredBatchTitle}" has been handed over to ${deliveredNgoName} and marked Delivered.`
      );
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
      setTimeout(() => {
        setOtpSuccess(false);
        setOtpModalOpen(false);
        setEnteredOtp('');
      }, 1500);
    } else {
      setOtpError(res.message);
    }
  };

  const completedCount = currentUser?.deliveriesCompleted || pastDeliveries.length;
  const mealsDeliveredCount = pastDeliveries.reduce((sum, r) => sum + r.requestedQuantity, 0);
  const serviceTier =
    completedCount >= 12 ? 'Gold Campus Hero' : completedCount >= 5 ? 'Silver Courier' : 'Bronze Responder';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {deliveryNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-3 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{deliveryNotice}</span>
          </div>
          <button
            onClick={() => setDeliveryNotice(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold overflow-hidden border border-emerald-200 shrink-0">
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <Bike className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
                {currentUser?.name}
              </h1>
              <span className="text-[11px] font-semibold text-emerald-700">
                · {serviceTier}
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              ID: {currentUser?.studentId || 'CS-2024-STUDENT'} · {currentUser?.department} · Mode:{' '}
              {currentUser?.vehicleType?.toUpperCase() || 'BICYCLE'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            onClick={() => setCertificateOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Service Certificate</span>
          </button>

          {onOpenEditProfile && (
            <button
              onClick={onOpenEditProfile}
              className="px-3.5 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <UserCog className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          )}

          {/* Availability Toggle */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-xl text-xs font-medium">
            <span className="text-neutral-500 px-2 hidden sm:inline">Status:</span>
            <button
              onClick={() => handleToggleAvailability('available')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                availability === 'available'
                  ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Available
            </button>
            <button
              onClick={() => handleToggleAvailability('busy')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                availability === 'busy'
                  ? 'bg-amber-600 text-white shadow-xs font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Busy
            </button>
            <button
              onClick={() => handleToggleAvailability('offline')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                availability === 'offline'
                  ? 'bg-neutral-800 text-white shadow-xs font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Offline
            </button>
          </div>
        </div>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {completedCount} missions
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">Deliveries Safely Completed</div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-neutral-900 tabular-nums">
            {mealsDeliveredCount} portions
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">Food Portions Rescued</div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-blue-700 tabular-nums">
            {Math.round(mealsDeliveredCount * 0.45 * 2.5)} kg
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">CO₂e Emissions Prevented</div>
        </div>
      </div>

      {/* CURRENT ACTIVE MISSION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900">Active Mission Assignment</h2>
          {currentTask && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 uppercase">
              Dual-OTP Protected
            </span>
          )}
        </div>

        {!currentTask ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-neutral-200">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-neutral-900">No active assignment right now</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              You're currently marked as {availability.toUpperCase()}. The Campus Administrator will dispatch delivery tasks to you as canteens verify NGO requests.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
                  Mission Target
                </span>
                <h3 className="text-lg font-bold text-neutral-900 mt-0.5">
                  {currentTask.listingTitle} ({currentTask.requestedQuantity} {currentTask.unit})
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                    currentTask.status === 'in_transit'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-purple-50 text-purple-700 border border-purple-200'
                  }`}
                >
                  {currentTask.status === 'in_transit'
                    ? 'In Transit to NGO'
                    : 'Awaiting Canteen Pickup OTP'}
                </span>
              </div>
            </div>

            {/* Stepper: Step 1 Canteen Pickup OTP -> Step 2 NGO Delivery OTP */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pickup Stage */}
              <div
                className={`p-5 rounded-2xl border transition-colors ${
                  currentTask.status === 'volunteer_assigned'
                    ? 'border-emerald-600 bg-emerald-50/20'
                    : 'border-neutral-200 bg-neutral-50/60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                      1
                    </span>
                    Pickup from Canteen
                  </span>
                  {currentTask.status === 'in_transit' && (
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> OTP Verified
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs text-neutral-700">
                  <div className="font-bold text-sm text-neutral-900">{currentTask.providerName}</div>
                  <div className="flex items-start gap-1.5 text-neutral-600">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                    <span>
                      {currentTask.pickupLocation || 'Central Mess Service Gate 2 (Rear Loading Bay)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 pt-1">
                    Request the 4-digit Pickup OTP from the dining supervisor at handover.
                  </p>
                </div>

                {currentTask.status === 'volunteer_assigned' && (
                  <div className="mt-4 pt-3 border-t border-neutral-200/60">
                    <button
                      onClick={() => {
                        setPickupOtpModalOpen(true);
                        setPickupOtpError('');
                        setEnteredPickupOtp('');
                      }}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-2"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Enter Canteen Pickup OTP</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Delivery Stage */}
              <div
                className={`p-5 rounded-2xl border transition-colors ${
                  currentTask.status === 'in_transit'
                    ? 'border-blue-600 bg-blue-50/20'
                    : 'border-neutral-200 bg-neutral-50/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                      2
                    </span>
                    Deliver to NGO Shelter
                  </span>
                  <span className="text-xs text-neutral-500 font-mono">Delivery OTP</span>
                </div>

                <div className="space-y-2 text-xs text-neutral-700">
                  <div className="font-bold text-sm text-neutral-900">{currentTask.ngoName}</div>
                  <div className="flex items-start gap-1.5 text-neutral-600">
                    <Navigation className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                    <span>{currentTask.ngoAddress}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-neutral-600 text-[11px]">
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{currentTask.ngoPhone}</span>
                  </div>
                </div>

                {currentTask.status === 'in_transit' ? (
                  <div className="mt-4 pt-3 border-t border-neutral-200/60">
                    <button
                      onClick={() => {
                        setOtpModalOpen(true);
                        setOtpError('');
                      }}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-2"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Enter NGO Delivery OTP</span>
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 text-[11px] text-neutral-400 italic">
                    Unlocks once pickup OTP is verified at the canteen.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delivery Mission History */}
      <div className="space-y-4 pt-4">
        <h2 className="text-base font-bold text-neutral-900">
          My Delivery Mission History ({pastDeliveries.length})
        </h2>

        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <tr>
                <th className="p-3.5">Mission Batch</th>
                <th className="p-3.5">Canteen Source</th>
                <th className="p-3.5">NGO Destination</th>
                <th className="p-3.5">Quantity</th>
                <th className="p-3.5">Completed Date</th>
                <th className="p-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {pastDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-neutral-500">
                    No completed deliveries yet.
                  </td>
                </tr>
              ) : (
                pastDeliveries.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="p-3.5 font-semibold text-neutral-900">{p.listingTitle}</td>
                    <td className="p-3.5 text-neutral-600">{p.providerName}</td>
                    <td className="p-3.5 text-neutral-600">{p.ngoName}</td>
                    <td className="p-3.5 font-bold text-emerald-700 tabular-nums">
                      {p.requestedQuantity} {p.unit}
                    </td>
                    <td className="p-3.5 text-neutral-500">
                      {p.completedAt ? new Date(p.completedAt).toLocaleDateString() : 'Today'}
                    </td>
                    <td className="p-3.5 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Delivered</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CANTEEN PICKUP OTP MODAL */}
      {pickupOtpModalOpen && currentTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-bold text-neutral-900 text-base">Canteen Pickup OTP Verification</h3>
              <button
                onClick={() => setPickupOtpModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyPickupOtp} className="mt-4 space-y-4 text-xs">
              <p className="text-neutral-600 leading-relaxed">
                Ask the dining supervisor at <strong>{currentTask.providerName}</strong> for their 4-digit Pickup OTP to confirm custody of the food batch.
              </p>

              {pickupOtpError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {pickupOtpError}
                </div>
              )}

              <div className="text-center">
                <label className="block font-medium text-neutral-700 mb-1.5">
                  4-Digit Canteen Pickup OTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={enteredPickupOtp}
                  onChange={(e) => setEnteredPickupOtp(e.target.value)}
                  placeholder="••••"
                  className="w-44 mx-auto text-center text-3xl font-mono font-bold tracking-widest px-3 py-2 border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-medium text-neutral-700">
                    Handover Photo Proof
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3 p-2.5 bg-neutral-50 rounded-xl border border-neutral-200">
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-neutral-300 bg-neutral-100 shrink-0">
                    <img
                      src={pickupProofUrl}
                      alt="Handover proof"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    Sealed insulated food container photo attached for chain-of-custody audit.
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPickupOtpModalOpen(false)}
                  className="px-4 py-2 font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm"
                >
                  Verify OTP & Start Transit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NGO DELIVERY OTP MODAL */}
      {otpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-neutral-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 mx-auto flex items-center justify-center mb-2">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-neutral-900 text-base">Enter NGO Delivery OTP</h3>
            <p className="text-xs text-neutral-500 mt-1">
              Ask the NGO shelter coordinator for their 4-digit Delivery OTP displayed on their dashboard.
            </p>

            {otpSuccess ? (
              <div className="py-6 space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-sm text-neutral-900">Marked as Delivered!</h4>
                <p className="text-xs text-neutral-600">
                  Food handover confirmed and mission status updated to Delivered. Thank you!
                </p>
              </div>
            ) : (
              <form onSubmit={handleVerifyDeliveryOtp} className="mt-4 space-y-4">
                {otpError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {otpError}
                  </div>
                )}

                <div>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    placeholder="••••"
                    className="w-40 mx-auto text-center text-3xl font-mono font-bold tracking-widest px-3 py-2 border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOtpModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm"
                  >
                    Verify & Complete
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* VOLUNTEER SUSTAINABILITY SERVICE CERTIFICATE MODAL */}
      {certificateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95 text-center space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setCertificateOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 rounded-2xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                University Sustainability Office
              </div>
              <h3 className="text-xl font-extrabold text-neutral-900">
                Certificate of Food Rescue Service
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                This certifies that <strong>{currentUser?.name}</strong> ({currentUser?.studentId || 'Campus Courier'},{' '}
                {currentUser?.department || 'Student Volunteer'}) has achieved{' '}
                <strong>{serviceTier}</strong> standing in the CampusBite Food Waste Redistribution Program.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-emerald-200/60 text-xs">
                <div>
                  <div className="text-lg font-extrabold text-neutral-900 tabular-nums">{completedCount}</div>
                  <div className="text-[10px] text-neutral-500">Verified Missions</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 tabular-nums">
                    {Math.max(mealsDeliveredCount, completedCount * 22)}
                  </div>
                  <div className="text-[10px] text-neutral-500">Meals Redirected</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-blue-700 tabular-nums">
                    {Math.round(Math.max(mealsDeliveredCount, completedCount * 22) * 0.45 * 2.5)} kg
                  </div>
                  <div className="text-[10px] text-neutral-500">CO₂e Saved</div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setCertificateOpen(false)}
              className="w-full py-2.5 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl"
            >
              Close Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
