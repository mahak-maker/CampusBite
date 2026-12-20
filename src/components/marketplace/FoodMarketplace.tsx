import React, { useState, useEffect } from 'react';
import {
  Search,
  Clock,
  MapPin,
  AlertCircle,
  Utensils,
  Leaf,
  ChevronRight,
  X,
  Send,
  Info,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import { getListings, createFoodRequest, subscribeToStore } from '../../services/storage';
import { FoodListing, UserRole } from '../../types';

interface FoodMarketplaceProps {
  onOpenAuth: (mode?: 'login' | 'register', role?: UserRole) => void;
  onNavigateToDashboard?: () => void;
}

export const FoodMarketplace: React.FC<FoodMarketplaceProps> = ({
  onOpenAuth,
  onNavigateToDashboard,
}) => {
  const { currentUser, isAuthenticated } = useAuth();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [allergenExclude, setAllergenExclude] = useState<string>('none');

  // Inline role notice (replaces window.alert)
  const [roleNotice, setRoleNotice] = useState<string | null>(null);

  // Request Modal State
  const [requestListing, setRequestListing] = useState<FoodListing | null>(null);
  const [requestedQty, setRequestedQty] = useState<number>(10);
  const [beneficiaryCount, setBeneficiaryCount] = useState<number>(10);
  const [distributionTime, setDistributionTime] = useState('Dinner distribution at 19:00');
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  const reloadData = () => {
    setListings(getListings());
  };

  useEffect(() => {
    reloadData();
    const unsub = subscribeToStore(reloadData);
    return unsub;
  }, []);

  const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'All Surplus' },
    { id: 'cooked_meals', label: 'Cooked Meals' },
    { id: 'bakery_snacks', label: 'Bakery & Snacks' },
    { id: 'dairy_beverages', label: 'Dairy & Drinks' },
    { id: 'raw_produce', label: 'Fresh Produce' },
  ];

  const filteredListings = listings.filter((l) => {
    const isAvailable =
      (l.status === 'approved' || l.status === 'partially_reserved') && l.availableQuantity > 0;
    if (!isAvailable) return false;

    if (vegOnly && !l.isVegetarian) return false;
    if (selectedCategory !== 'all' && l.category !== selectedCategory) return false;

    if (allergenExclude !== 'none') {
      const hasAllergen = l.allergens.some((a) =>
        a.toLowerCase().includes(allergenExclude.toLowerCase())
      );
      if (hasAllergen) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = l.title.toLowerCase().includes(q);
      const matchProvider = l.providerName.toLowerCase().includes(q);
      const matchLoc = l.pickupLocation.toLowerCase().includes(q);
      const matchDesc = l.description.toLowerCase().includes(q);
      if (!matchTitle && !matchProvider && !matchLoc && !matchDesc) return false;
    }

    return true;
  });

  const handleOpenRequestModal = (listing: FoodListing) => {
    setRoleNotice(null);
    if (!isAuthenticated) {
      onOpenAuth('login', 'ngo');
      return;
    }
    if (currentUser?.role !== 'ngo' && currentUser?.role !== 'admin') {
      setRoleNotice(
        `Your active role is ${currentUser?.role.toUpperCase()}. Only verified NGO accounts can submit food redistribution requests.`
      );
      return;
    }
    setRequestListing(listing);
    setRequestedQty(Math.min(listing.availableQuantity, 20));
    setBeneficiaryCount(Math.min(listing.availableQuantity, 20));
    setRequestSuccess(null);
    setRequestError(null);
  };

  const handleConfirmRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestListing || !currentUser) return;

    const res = createFoodRequest({
      listingId: requestListing.id,
      ngoUser: currentUser,
      requestedQuantity: requestedQty,
      beneficiaryCount,
      intendedDistributionTime: distributionTime,
    });

    if (res.success && res.request) {
      setRequestSuccess(
        `Your request for ${requestedQty} ${requestListing.unit} has been sent to ${requestListing.providerName}. It will be confirmed once Canteen Staff approves it.`
      );
      setTimeout(() => {
        setRequestListing(null);
        if (onNavigateToDashboard) {
          onNavigateToDashboard();
        }
      }, 2400);
    } else {
      setRequestError(res.message);
    }
  };

  const getUrgencyText = (deadlineIso: string) => {
    try {
      const diffHrs = (new Date(deadlineIso).getTime() - Date.now()) / (1000 * 60 * 60);
      if (diffHrs < 2) {
        return `Expiring in ${Math.max(1, Math.round(diffHrs * 60))}m`;
      }
      return `By ${new Date(deadlineIso).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    } catch {
      return 'Today';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Available Surplus
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1 tracking-tight">
            Campus Food Redistribution Board
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Real-time surplus listings certified by campus dining supervisors for accredited NGOs and shelters.
          </p>
        </div>

        {isAuthenticated && currentUser?.role !== 'ngo' && (
          <div className="p-3.5 bg-neutral-100 rounded-2xl border border-neutral-200 text-xs text-neutral-600 max-w-sm">
            <span className="font-semibold text-neutral-900 block mb-0.5">
              Signed in as {currentUser?.role.toUpperCase()}
            </span>
            NGO Partner login is required to place reservations for shelter delivery.
          </div>
        )}
      </div>

      {/* Inline Role Notice Banner (replaces alert) */}
      {roleNotice && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{roleNotice}</span>
          </div>
          <button
            onClick={() => setRoleNotice(null)}
            className="text-amber-700 hover:text-amber-950 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food by name, dining hall, pickup location, or ingredients..."
              className="w-full text-xs pl-9 pr-4 py-3 bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-2xs"
            />
          </div>

          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-4 py-3 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border whitespace-nowrap ${
              vegOnly
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <Leaf className={`w-3.5 h-3.5 ${vegOnly ? 'text-emerald-600' : 'text-neutral-400'}`} />
            <span>Vegetarian Only</span>
          </button>
        </div>

        {/* Category tabs & Allergen-free quick filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-neutral-900 text-white shadow-2xs'
                    : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-neutral-500 font-medium mr-1">Allergen-Free:</span>
            {[
              { id: 'none', label: 'Any' },
              { id: 'dairy', label: 'Dairy-Free' },
              { id: 'gluten', label: 'Gluten-Free' },
              { id: 'nut', label: 'Nut-Free' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setAllergenExclude(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                  allergenExclude === opt.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200">
          <Utensils className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-neutral-900">No surplus batches found</h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto mt-1">
            Try adjusting your search criteria or check back after the afternoon dining hall meal shift.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            <div
              key={listing.id}
              className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Photo & clean scrim overlay */}
                <div className="h-52 relative bg-neutral-100 overflow-hidden">
                  <img
                    src={listing.imageUrl}
                    alt={listing.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end justify-between p-4 text-white">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-emerald-300">
                        {listing.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                      </div>
                      <div className="text-sm font-bold tabular-nums">
                        {listing.availableQuantity} of {listing.quantity} {listing.unit} left
                      </div>
                    </div>
                    <div className="text-[11px] font-medium text-neutral-100 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{getUrgencyText(listing.pickupDeadline)}</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <div>
                    <div className="text-[11px] text-neutral-500 font-medium flex items-center gap-1.5">
                      <span className="font-semibold text-neutral-800">{listing.providerName}</span>
                      <span>·</span>
                      <span className="truncate">{listing.providerLocation}</span>
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 mt-1">
                      {listing.title}
                    </h3>
                  </div>

                  <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {listing.description}
                  </p>

                  {/* Food Spec Details */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                    <div>
                      <span className="text-neutral-400 block text-[10px]">Storage Condition</span>
                      <span className="font-medium text-neutral-800">{listing.storageCondition}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[10px]">Allergens</span>
                      <span className="font-medium text-neutral-800">
                        {listing.allergens.join(', ') || 'None reported'}
                      </span>
                    </div>
                  </div>

                  {/* Pickup location */}
                  <div className="flex items-start gap-1.5 text-xs text-neutral-600">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{listing.pickupLocation}</span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => handleOpenRequestModal(listing)}
                  className="w-full py-2.5 text-xs font-semibold rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <span>Request for Redistribution</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REQUEST FOOD MODAL */}
      {requestListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Request Food Allocation</h3>
                <p className="text-xs text-neutral-500 mt-0.5">{requestListing.title}</p>
              </div>
              <button
                onClick={() => setRequestListing(null)}
                className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-xl hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {requestSuccess ? (
              <div className="py-8 text-center space-y-2">
                <Clock className="w-12 h-12 text-amber-500 mx-auto" />
                <h4 className="font-bold text-base text-neutral-900">
                  Request Sent — Awaiting Canteen Approval
                </h4>
                <p className="text-xs text-neutral-600 max-w-sm mx-auto">{requestSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleConfirmRequest} className="mt-4 space-y-4">
                {requestError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{requestError}</span>
                  </div>
                )}

                <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Provider:</span>
                    <span className="font-semibold text-neutral-800">{requestListing.providerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Available Inventory:</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {requestListing.availableQuantity} {requestListing.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Pickup Deadline:</span>
                    <span className="text-neutral-800">
                      {new Date(requestListing.pickupDeadline).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Quantity Needed ({requestListing.unit})
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      required
                      min={1}
                      max={requestListing.availableQuantity}
                      value={requestedQty}
                      onChange={(e) => setRequestedQty(parseInt(e.target.value, 10) || 1)}
                      className="w-32 text-xs px-3 py-2 border border-neutral-300 rounded-xl tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setRequestedQty(requestListing.availableQuantity)}
                      className="text-xs text-emerald-700 font-semibold hover:underline"
                    >
                      Request Entire Batch ({requestListing.availableQuantity} {requestListing.unit})
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Estimated Beneficiary Count
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={beneficiaryCount}
                    onChange={(e) => setBeneficiaryCount(parseInt(e.target.value, 10) || 1)}
                    placeholder="Number of persons to be fed"
                    className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Intended Distribution Schedule
                  </label>
                  <input
                    type="text"
                    required
                    value={distributionTime}
                    onChange={(e) => setDistributionTime(e.target.value)}
                    placeholder="e.g. Tonight dinner service at shelter"
                    className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setRequestListing(null)}
                    className="px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
