import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Plus,
  KeyRound,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit3,
  X,
  Send,
  UserCog,
  Upload,
  Clock,
  XCircle,
  Receipt,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import {
  getListings,
  createListing,
  updateListing,
  deleteListing,
  getRequests,
  approveRequestByCanteen,
  rejectRequestByCanteen,
  subscribeToStore,
} from '../../services/storage';
import { FoodCategory, FoodListing, FoodRequest } from '../../types';
import { RequestTimeline } from '../common/RequestTimeline';
import { compressImageFile } from '../../utils/imageUpload';
import confetti from 'canvas-confetti';

interface CanteenDashboardProps {
  onOpenEditProfile?: () => void;
}

const CURATED_FOOD_PHOTOS = [
  {
    label: 'Cooked Meals & Curries',
    url: '/src/assets/images/canteen_food_spread_1793810727403.jpg',
  },
  {
    label: 'Bakery & Sandwiches',
    url: '/src/assets/images/bakery_sandwiches_spread_1795021957323.jpg',
  },
  {
    label: 'Fresh Fruit & Dairy',
    url: '/src/assets/images/fresh_fruit_dairy_1795021957926.jpg',
  },
  {
    label: 'Bulk Trays & Containers',
    url: '/src/assets/images/hero_food_redistribution_1793810712056.jpg',
  },
  {
    label: 'Packed Meal Crates',
    url: '/src/assets/images/ngo_community_kitchen_1795021958987.jpg',
  },
];

export const CanteenDashboard: React.FC<CanteenDashboardProps> = ({ onOpenEditProfile }) => {
  const { currentUser } = useAuth();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);

  // Status banner feedback
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Listing Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<FoodListing | null>(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<FoodListing | null>(null);

  // Handover & Receipt Modals
  const [handoverOtpModalReq, setHandoverOtpModalReq] = useState<FoodRequest | null>(null);
  const [receiptReq, setReceiptReq] = useState<FoodRequest | null>(null);

  // Form State for Create / Edit Listing
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('cooked_meals');
  const [description, setDescription] = useState('');
  const [isVegetarian, setIsVegetarian] = useState(true);
  const [quantity, setQuantity] = useState<number>(30);
  const [unit, setUnit] = useState<'meals' | 'kg'>('meals');
  const [imageUrl, setImageUrl] = useState(CURATED_FOOD_PHOTOS[0].url);
  const [storageCondition, setStorageCondition] = useState('Hot Holding (>65°C)');
  const [allergensText, setAllergensText] = useState('Dairy');
  const [pickupLocation, setPickupLocation] = useState(
    currentUser?.campusLocation || 'Central Mess Loading Gate 2'
  );
  const [pickupHoursAhead, setPickupHoursAhead] = useState(5);

  const reloadData = () => {
    if (currentUser) {
      const myLit = getListings().filter((l) => l.providerId === currentUser.id);
      setListings(myLit);
      const myReq = getRequests().filter((r) => r.providerId === currentUser.id);
      setRequests(myReq);
    }
  };

  useEffect(() => {
    reloadData();
    const unsub = subscribeToStore(reloadData);
    return unsub;
  }, [currentUser]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setActionFeedback({ type, text });
    setTimeout(() => {
      setActionFeedback(null);
    }, 4500);
  };

  const openCreateModal = () => {
    setEditingListing(null);
    setTitle('');
    setCategory('cooked_meals');
    setDescription('');
    setIsVegetarian(true);
    setQuantity(30);
    setUnit('meals');
    setImageUrl(CURATED_FOOD_PHOTOS[0].url);
    setStorageCondition('Hot Holding (>65°C)');
    setAllergensText('Dairy');
    setPickupLocation(currentUser?.campusLocation || 'Central Mess Loading Gate 2');
    setPickupHoursAhead(5);
    setIsFormModalOpen(true);
  };

  const openEditModal = (listing: FoodListing) => {
    setEditingListing(listing);
    setTitle(listing.title);
    setCategory(listing.category);
    setDescription(listing.description);
    setIsVegetarian(listing.isVegetarian);
    setQuantity(listing.quantity);
    setUnit(listing.unit);
    setImageUrl(listing.imageUrl);
    setStorageCondition(listing.storageCondition);
    setAllergensText(listing.allergens.join(', '));
    setPickupLocation(listing.pickupLocation);
    setPickupHoursAhead(5);
    setIsFormModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640, 0.8);
      setImageUrl(compressed);
    } catch {
      showToast('error', 'Failed to load uploaded food photo.');
    }
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !title.trim()) return;

    const allergensList = allergensText
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    if (editingListing) {
      const reservedQty = editingListing.quantity - editingListing.availableQuantity;
      const newQuantity = Math.max(quantity, reservedQty);
      const newAvailable = newQuantity - reservedQty;

      updateListing({
        ...editingListing,
        title: title.trim(),
        category,
        description: description.trim(),
        isVegetarian,
        quantity: newQuantity,
        availableQuantity: newAvailable,
        unit,
        imageUrl,
        storageCondition,
        allergens: allergensList.length > 0 ? allergensList : ['None'],
        pickupLocation: pickupLocation.trim(),
      });

      setIsFormModalOpen(false);
      showToast('success', `Updated "${title.trim()}" successfully.`);
      return;
    }

    const now = new Date();
    const prepTime = now.toISOString();
    const expiryTime = new Date(
      now.getTime() + (pickupHoursAhead + 2) * 60 * 60 * 1000
    ).toISOString();
    const pickupDeadline = new Date(now.getTime() + pickupHoursAhead * 60 * 60 * 1000).toISOString();

    createListing({
      providerId: currentUser.id,
      providerName: currentUser.canteenName || currentUser.name,
      providerLocation: currentUser.campusLocation || 'Main Campus Dining',
      title: title.trim(),
      category,
      description: description.trim(),
      isVegetarian,
      quantity,
      unit,
      imageUrl,
      prepDateTime: prepTime,
      expiryDateTime: expiryTime,
      storageCondition,
      allergens: allergensList.length > 0 ? allergensList : ['None'],
      pickupLocation: pickupLocation.trim(),
      pickupDeadline,
    });

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });

    setIsFormModalOpen(false);
    showToast('success', `Surplus batch "${title.trim()}" submitted for admin approval.`);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteTarget) return;
    const res = deleteListing(confirmDeleteTarget.id);
    setConfirmDeleteTarget(null);
    if (res.success) {
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleDirectApproveRequest = (req: FoodRequest) => {
    const res = approveRequestByCanteen(req.id);
    if (res.success) {
      confetti({
        particleCount: 45,
        spread: 55,
        origin: { y: 0.6 },
      });
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleDeclineRequest = (req: FoodRequest) => {
    const res = rejectRequestByCanteen(req.id, 'Declined by Canteen Staff during verification');
    if (res.success) {
      showToast('success', res.message);
    }
  };

  // Metrics
  const totalMealsDonated = listings.reduce(
    (acc, l) => acc + (l.quantity - l.availableQuantity),
    0
  );
  const activeBatchesCount = listings.filter(
    (l) => l.status === 'approved' || l.status === 'partially_reserved'
  ).length;
  const pendingOtpVerifications = requests.filter(
    (r) => r.status === 'pending_canteen_verification'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Toast Notification */}
      {actionFeedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 shadow-sm animate-in fade-in duration-150 ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{actionFeedback.text}</span>
          </div>
          <button
            onClick={() => setActionFeedback(null)}
            className="text-neutral-500 hover:text-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center justify-center font-bold shrink-0 overflow-hidden">
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <Utensils className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
                {currentUser?.canteenName || 'Dining Facility Hub'}
              </h1>
              <span className="text-[11px] font-semibold text-emerald-700">
                · FSSAI Certified
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Supervisor: {currentUser?.name} · {currentUser?.campusLocation} · {currentUser?.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {onOpenEditProfile && (
            <button
              onClick={onOpenEditProfile}
              className="px-3.5 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <UserCog className="w-4 h-4 text-neutral-500" />
              <span>Edit Profile</span>
            </button>
          )}
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Post Food Surplus Batch</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-neutral-900 tabular-nums">
            {totalMealsDonated} {listings[0]?.unit || 'meals'}
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">Surplus Rescued to Date</div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {activeBatchesCount}
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">
            Live Active Batches Open to NGOs
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-amber-700 tabular-nums">
            {pendingOtpVerifications}
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">
            NGO Requests Awaiting Approval
          </div>
        </div>
      </div>

      {/* Incoming NGO Requests Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-neutral-900">
              Incoming NGO Requests ({requests.length})
            </h2>
            <p className="text-xs text-neutral-500">
              Approve or decline incoming NGO food requests with one click, and share Pickup OTPs with assigned student couriers.
            </p>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-neutral-200 text-xs text-neutral-500">
            No NGO food requests received yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-neutral-900">{r.listingTitle}</span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
                        {r.requestedQuantity} {r.unit}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          r.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : r.status === 'pending_canteen_verification'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : r.status === 'rejected' || r.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {r.status === 'delivered'
                          ? 'Delivered'
                          : r.status === 'pending_canteen_verification'
                          ? 'Pending Approval'
                          : r.status === 'pending_admin_review'
                          ? 'Approved · Assigning Courier'
                          : r.status === 'volunteer_assigned'
                          ? 'Volunteer Assigned'
                          : r.status === 'in_transit'
                          ? 'In Transit'
                          : r.status === 'rejected'
                          ? 'Declined'
                          : r.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="text-xs text-neutral-600 flex flex-wrap items-center gap-2">
                      <span>
                        <strong>NGO:</strong> {r.ngoName} ({r.ngoPhone})
                      </span>
                      <span>·</span>
                      <span>
                        <strong>Beneficiaries:</strong> ~{r.beneficiaryCount} people
                      </span>
                      {r.assignedVolunteerName && (
                        <>
                          <span>·</span>
                          <span>
                            <strong>Courier:</strong> {r.assignedVolunteerName} ({r.assignedVolunteerPhone})
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Role Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {r.status === 'pending_canteen_verification' && (
                      <>
                        <button
                          onClick={() => handleDeclineRequest(r)}
                          className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center gap-1.5 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                        <button
                          onClick={() => handleDirectApproveRequest(r)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve Request</span>
                        </button>
                      </>
                    )}

                    {(r.status === 'volunteer_assigned' || r.status === 'pending_admin_review') && (
                      <button
                        onClick={() => setHandoverOtpModalReq(r)}
                        className="px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                        <span>Courier Pickup OTP: {r.pickupOtp}</span>
                      </button>
                    )}

                    {r.status === 'delivered' && (
                      <button
                        onClick={() => setReceiptReq(r)}
                        className="px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Delivered · Receipt</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Live 5-Stage Progress Timeline */}
                <RequestTimeline request={r} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Listings Section */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-neutral-900">
            Current Food Listings ({listings.length})
          </h2>
          <span className="text-xs text-neutral-500">
            Edit quantities, update photos, or remove surplus batches anytime.
          </span>
        </div>

        {listings.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200">
            <Utensils className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-neutral-900">No active surplus recorded</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              Whenever you have safe, edible food remaining after cafeteria shifts, click "Post Food Surplus Batch" above.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
            >
              Post Your First Batch
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {listings.map((l) => (
              <div
                key={l.id}
                className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="h-44 relative bg-neutral-100 overflow-hidden">
                    <img
                      src={l.imageUrl}
                      alt={l.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                      <div className="text-xs font-medium">
                        {l.category.replace('_', ' ')} ·{' '}
                        {l.isVegetarian ? 'Vegetarian' : 'Non-Veg'}
                      </div>
                      <div className="text-sm font-bold tabular-nums">
                        {l.availableQuantity} / {l.quantity} {l.unit}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-neutral-900 leading-snug">{l.title}</h3>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          l.status === 'approved'
                            ? 'text-emerald-700'
                            : l.status === 'pending_approval'
                            ? 'text-amber-700'
                            : l.status === 'fully_reserved'
                            ? 'text-purple-700'
                            : 'text-neutral-600'
                        }`}
                      >
                        {l.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {l.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                        <span className="truncate max-w-[200px]">{l.pickupLocation}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <span>
                          By{' '}
                          {new Date(l.pickupDeadline).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-neutral-50/70 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-neutral-500">
                    OTP Handover Protected
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(l)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-900 hover:bg-neutral-200/70 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => setConfirmDeleteTarget(l)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* COURIER PICKUP OTP MODAL */}
      {handoverOtpModalReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-neutral-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-neutral-900 text-base">Volunteer Pickup Handover OTP</h3>
            <p className="text-xs text-neutral-500 mt-1">
              Share this 4-digit OTP with the arriving student courier to authorize physical pickup from your kitchen bay.
            </p>

            <div className="my-5 p-5 bg-neutral-50 rounded-2xl border border-neutral-200">
              <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                Courier Pickup OTP
              </div>
              <div className="text-4xl font-black font-mono tracking-[0.25em] text-neutral-900 mt-1 tabular-nums">
                {handoverOtpModalReq.pickupOtp}
              </div>
            </div>

            <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-100 text-left space-y-1">
              <div>
                <strong>Batch:</strong> {handoverOtpModalReq.listingTitle} (
                {handoverOtpModalReq.requestedQuantity} {handoverOtpModalReq.unit})
              </div>
              <div>
                <strong>Courier:</strong>{' '}
                {handoverOtpModalReq.assignedVolunteerName || 'Admin assigning courier'}
              </div>
              <div>
                <strong>Destination NGO:</strong> {handoverOtpModalReq.ngoName}
              </div>
            </div>

            <button
              onClick={() => setHandoverOtpModalReq(null)}
              className="mt-5 w-full py-2.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* VERIFIED DONATION RECEIPT MODAL */}
      {receiptReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-neutral-900 text-base">Verified Donation Receipt</h3>
              </div>
              <button
                onClick={() => setReceiptReq(null)}
                className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs bg-neutral-50 p-4 rounded-2xl border border-neutral-200">
              <div className="flex justify-between">
                <span className="text-neutral-500">Receipt ID</span>
                <span className="font-mono font-bold text-neutral-900">{receiptReq.id.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Food Batch</span>
                <span className="font-semibold text-neutral-900">{receiptReq.listingTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Quantity Donated</span>
                <span className="font-bold text-emerald-700">
                  {receiptReq.requestedQuantity} {receiptReq.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Receiving NGO</span>
                <span className="font-semibold text-neutral-900">{receiptReq.ngoName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Student Courier</span>
                <span className="font-medium text-neutral-800">{receiptReq.assignedVolunteerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">CO₂e Prevented</span>
                <span className="font-bold text-emerald-700">
                  ~{Math.round(receiptReq.requestedQuantity * 0.45 * 2.5)} kg CO₂e
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Status</span>
                <span className="font-bold text-emerald-700">Delivered · OTP Verified</span>
              </div>
            </div>
            <button
              onClick={() => setReceiptReq(null)}
              className="mt-5 w-full py-2.5 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}

      {/* IN-APP REMOVE CONFIRMATION MODAL */}
      {confirmDeleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Remove Food Listing?</h3>
                <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                  Are you sure you want to remove <strong>"{confirmDeleteTarget.title}"</strong>? Any pending un-dispatched requests on this batch will be cancelled and affected NGOs will be notified.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 mt-6 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setConfirmDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors"
              >
                Keep Listing
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-2xs"
              >
                Yes, Remove Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE OR EDIT LISTING MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-neutral-200 my-8 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">
                  {editingListing ? 'Edit Food Surplus Batch' : 'New Food Surplus Batch'}
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Logged on behalf of {currentUser?.canteenName}
                </p>
              </div>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveListing} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">Food Item Name</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Steamed Basmati Rice & Chickpea Curry"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl bg-white"
                  >
                    <option value="cooked_meals">Cooked Meals (Warm/Buffet)</option>
                    <option value="bakery_snacks">Bakery & Sandwiches</option>
                    <option value="dairy_beverages">Dairy & Drinks</option>
                    <option value="raw_produce">Fresh Produce / Fruit</option>
                    <option value="packaged_food">Packaged Pre-portioned</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Dietary Spec</label>
                  <select
                    value={isVegetarian ? 'veg' : 'nonveg'}
                    onChange={(e) => setIsVegetarian(e.target.value === 'veg')}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl bg-white"
                  >
                    <option value="veg">100% Vegetarian</option>
                    <option value="nonveg">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Total Quantity</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl bg-white"
                  >
                    <option value="meals">Individual Meals / Portions</option>
                    <option value="kg">Kilograms (Bulk Trays)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Detailed Description</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include cooking method, container type (sealed foil trays, stainless gastronorms)..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Storage Condition</label>
                  <select
                    value={storageCondition}
                    onChange={(e) => setStorageCondition(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl bg-white"
                  >
                    <option value="Hot Holding (>65°C)">Hot Holding (&gt;65°C)</option>
                    <option value="Refrigerated (4°C)">Refrigerated (4°C)</option>
                    <option value="Room Temperature (Dry/Covered)">Room Temp (Dry/Covered)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Allergen Notice</label>
                  <input
                    type="text"
                    value={allergensText}
                    onChange={(e) => setAllergensText(e.target.value)}
                    placeholder="e.g. Dairy, Gluten, Nuts, None"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Pickup Location</label>
                  <input
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">
                    Pickup Deadline Window
                  </label>
                  <select
                    value={pickupHoursAhead}
                    onChange={(e) => setPickupHoursAhead(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl bg-white"
                  >
                    <option value={2}>Within 2 Hours (Urgent)</option>
                    <option value={4}>Within 4 Hours (Standard)</option>
                    <option value={6}>Within 6 Hours (Extended)</option>
                    <option value={12}>Within 12 Hours (Cold storage)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-medium text-neutral-700">
                    Food Photograph (Choose gallery photo or upload)
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {CURATED_FOOD_PHOTOS.map((photo) => (
                    <div
                      key={photo.url}
                      onClick={() => setImageUrl(photo.url)}
                      title={photo.label}
                      className={`h-14 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                        imageUrl === photo.url
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'border-neutral-200 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{editingListing ? 'Save Batch Changes' : 'Submit for Admin Approval'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
