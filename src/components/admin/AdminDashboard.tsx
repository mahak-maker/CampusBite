import React, { useState, useEffect } from 'react';
import {
  Shield,
  CheckCircle2,
  XCircle,
  FileText,
  UserCheck,
  Utensils,
  Bike,
  HeartHandshake,
  AlertTriangle,
  Clock,
  Eye,
  Send,
  Search,
  ExternalLink,
  MessageSquare,
  Users,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import {
  getUsers,
  updateUserVerification,
  getListings,
  reviewListing,
  getRequests,
  assignVolunteerAndApproveRequest,
  getFeedbackList,
  resolveFeedback,
  subscribeToStore,
} from '../../services/storage';
import { User, FoodListing, FoodRequest, FeedbackComplaint, VerificationStatus } from '../../types';

interface AdminDashboardProps {
  initialTab?: string;
  onOpenEditProfile?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialTab = 'verifications',
  onOpenEditProfile,
}) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'verifications' | 'listings_approval' | 'requests_approval' | 'deliveries' | 'feedback' | 'directory'
  >((initialTab as any) || 'verifications');

  const [users, setUsers] = useState<User[]>([]);
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [feedback, setFeedback] = useState<FeedbackComplaint[]>([]);

  // Modals
  const [docPreviewUser, setDocPreviewUser] = useState<User | null>(null);
  const [assignReqModal, setAssignReqModal] = useState<FoodRequest | null>(null);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<string>('');
  const [resolveFbModal, setResolveFbModal] = useState<FeedbackComplaint | null>(null);
  const [resolutionNote, setResolutionNote] = useState<string>('');

  const reloadAll = () => {
    setUsers(getUsers());
    setListings(getListings());
    setRequests(getRequests());
    setFeedback(getFeedbackList());
  };

  useEffect(() => {
    reloadAll();
    const unsub = subscribeToStore(reloadAll);
    return unsub;
  }, []);

  // Filtered queries
  const pendingUsers = users.filter((u) => u.verificationStatus === 'pending');
  const pendingListings = listings.filter((l) => l.status === 'pending_approval');
  const pendingRequests = requests.filter((r) => r.status === 'pending_admin_review');
  const activeDeliveries = requests.filter((r) => r.status === 'volunteer_assigned' || r.status === 'in_transit');
  const openFeedback = feedback.filter((f) => f.status !== 'resolved');
  const verifiedVolunteers = users.filter((u) => u.role === 'volunteer' && u.verificationStatus === 'approved');

  const handleVerifyUser = (userId: string, status: VerificationStatus) => {
    updateUserVerification(userId, status);
  };

  const handleReviewListing = (listingId: string, status: 'approved' | 'rejected') => {
    const notes = status === 'approved' ? 'Food safety & hygiene verified by Campus Admin' : 'Declined by Admin';
    reviewListing(listingId, status, notes);
  };

  const handleAssignVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignReqModal || !selectedVolunteerId) return;

    assignVolunteerAndApproveRequest(assignReqModal.id, selectedVolunteerId);
    setAssignReqModal(null);
    setSelectedVolunteerId('');
  };

  const handleResolveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveFbModal || !resolutionNote) return;

    resolveFeedback(resolveFbModal.id, resolutionNote);
    setResolveFbModal(null);
    setResolutionNote('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Banner & KPI Stat Row */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold overflow-hidden border border-purple-200 shrink-0">
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Shield className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
                  Sustainability Administration Console
                </h1>
                <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 uppercase">
                  Admin Level
                </span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Logged in as {currentUser?.name} · University Campus Sustainability & Safety Authority
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
              Active Safe Pipeline
            </span>
            {onOpenEditProfile && (
              <button
                onClick={onOpenEditProfile}
                className="px-3.5 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <UserCog className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Column Stat Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              activeTab === 'verifications'
                ? 'border-purple-600 bg-purple-50/40'
                : 'border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div className="text-2xl font-bold text-neutral-900 tabular-nums">
              {pendingUsers.length}
            </div>
            <div className="text-xs text-neutral-600 font-medium mt-1">Pending Verifications</div>
          </button>

          <button
            onClick={() => setActiveTab('listings_approval')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              activeTab === 'listings_approval'
                ? 'border-purple-600 bg-purple-50/40'
                : 'border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div className="text-2xl font-bold text-neutral-900 tabular-nums">
              {pendingListings.length}
            </div>
            <div className="text-xs text-neutral-600 font-medium mt-1">Listings to Approve</div>
          </button>

          <button
            onClick={() => setActiveTab('requests_approval')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              activeTab === 'requests_approval'
                ? 'border-purple-600 bg-purple-50/40'
                : 'border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div className="text-2xl font-bold text-neutral-900 tabular-nums">
              {pendingRequests.length}
            </div>
            <div className="text-xs text-neutral-600 font-medium mt-1">Pending Dispatches</div>
          </button>

          <button
            onClick={() => setActiveTab('feedback')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              activeTab === 'feedback'
                ? 'border-purple-600 bg-purple-50/40'
                : 'border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div className="text-2xl font-bold text-neutral-900 tabular-nums">
              {openFeedback.length}
            </div>
            <div className="text-xs text-neutral-600 font-medium mt-1">Open Reports & Inquiries</div>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-neutral-200 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('verifications')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'verifications'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>User Verification Requests ({pendingUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('listings_approval')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'listings_approval'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Food Listings Approvals ({pendingListings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('requests_approval')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'requests_approval'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Bike className="w-4 h-4" />
          <span>Food Requests & Dispatch ({pendingRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('deliveries')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'deliveries'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Live Delivery Tracking ({activeDeliveries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('feedback')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'feedback'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Complaints & Feedback ({openFeedback.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'directory'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>All Registered Directory ({users.length})</span>
        </button>
      </div>

      {/* TAB 1: USER VERIFICATIONS */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              Pending Campus Registrations ({pendingUsers.length})
            </h2>
            <span className="text-xs text-neutral-500">
              Verify credentials and statutory licenses before granting posting or request privileges.
            </span>
          </div>

          {pendingUsers.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-neutral-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-neutral-900">All verifications cleared!</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                No canteen, NGO, or volunteer registrations are pending review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingUsers.map((user) => (
                <div
                  key={user.id}
                  className="bg-white rounded-xl border border-neutral-200 p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-900">{user.name}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-700">
                        {user.role}
                      </span>
                      <span className="text-xs text-neutral-400">·</span>
                      <span className="text-xs text-neutral-500 font-mono">{user.email}</span>
                      <span className="text-xs text-neutral-400">·</span>
                      <span className="text-xs text-neutral-500">{user.phone}</span>
                    </div>

                    {/* Role specific credentials */}
                    {user.role === 'ngo' && (
                      <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                        <div>
                          <strong>Organization:</strong> {user.ngoName} (Reg: {user.registrationNo})
                        </div>
                        <div>
                          <strong>Capacity:</strong> {user.capacityMealsPerDay} meals/day ·{' '}
                          <strong>Depot Address:</strong> {user.address}
                        </div>
                      </div>
                    )}

                    {user.role === 'canteen' && (
                      <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                        <div>
                          <strong>Canteen:</strong> {user.canteenName} ·{' '}
                          <strong>Location:</strong> {user.campusLocation}
                        </div>
                        <div>
                          <strong>Food License:</strong> {user.fssaiOrLicenseNo}
                        </div>
                      </div>
                    )}

                    {user.role === 'volunteer' && (
                      <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                        <div>
                          <strong>Student ID:</strong> {user.studentId} ·{' '}
                          <strong>Department:</strong> {user.department}
                        </div>
                        <div>
                          <strong>Vehicle:</strong> {user.vehicleType?.toUpperCase()}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions & Document Preview */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setDocPreviewUser(user)}
                      className="px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview Doc</span>
                    </button>

                    <button
                      onClick={() => handleVerifyUser(user.id, 'rejected')}
                      className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>

                    <button
                      onClick={() => handleVerifyUser(user.id, 'approved')}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Account</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FOOD LISTINGS APPROVAL */}
      {activeTab === 'listings_approval' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              Food Listings Requiring Admin Safety Clearance ({pendingListings.length})
            </h2>
          </div>

          {pendingListings.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-neutral-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-neutral-900">All surplus listings approved</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Every active donation has been reviewed and certified for public release.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingListings.map((listing) => (
                <div
                  key={listing.id}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs flex flex-col justify-between"
                >
                  <div className="h-36 bg-neutral-100 relative overflow-hidden">
                    <img
                      src={listing.imageUrl}
                      alt={listing.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                      <span className="text-[11px] font-medium text-neutral-100">
                        {listing.providerName}
                      </span>
                      <span className="text-xs font-bold bg-emerald-600 px-2 py-0.5 rounded tabular-nums">
                        {listing.quantity} {listing.unit}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-neutral-900">{listing.title}</h3>
                    </div>

                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {listing.description}
                  </p>

                  <div className="text-[11px] grid grid-cols-2 gap-2 bg-neutral-50 p-2.5 rounded-lg text-neutral-600">
                    <div>
                      <span className="text-neutral-400 block">Cooked At</span>
                      <span className="font-medium text-neutral-800">
                        {new Date(listing.prepDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Expiry Deadline</span>
                      <span className="font-medium text-neutral-800">
                        {new Date(listing.expiryDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Holding Condition</span>
                      <span className="font-medium text-neutral-800">{listing.storageCondition}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Allergens</span>
                      <span className="font-medium text-neutral-800">
                        {listing.allergens.join(', ') || 'None'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                    <button
                      onClick={() => handleReviewListing(listing.id, 'rejected')}
                      className="px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleReviewListing(listing.id, 'approved')}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-2xs"
                    >
                      Certify & Make Live
                    </button>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FOOD REQUESTS & VOLUNTEER ASSIGNMENT */}
      {activeTab === 'requests_approval' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              NGO Requests Awaiting Volunteer Dispatch ({pendingRequests.length})
            </h2>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-neutral-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-neutral-900">No unassigned requests</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                All NGO reservations have had couriers assigned or are fulfilled.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-xl border border-neutral-200 p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-neutral-900">{req.ngoName}</span>
                      <span className="text-xs text-neutral-400">requested</span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
                        {req.requestedQuantity} {req.unit}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-600">
                      <strong>Food Batch:</strong> {req.listingTitle} · <strong>Source:</strong> {req.providerName}
                    </div>
                    <div className="text-xs text-neutral-500">
                      <strong>Delivery Destination:</strong> {req.ngoAddress} ·{' '}
                      <strong>Beneficiaries:</strong> ~{req.beneficiaryCount} people
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setAssignReqModal(req);
                        if (verifiedVolunteers.length > 0) {
                          setSelectedVolunteerId(verifiedVolunteers[0].id);
                        }
                      }}
                      className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <Bike className="w-3.5 h-3.5" />
                      <span>Assign Volunteer & Dispatch</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: LIVE DELIVERIES */}
      {activeTab === 'deliveries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              Live Delivery Pipeline ({activeDeliveries.length} active ·{' '}
              {requests.filter((r) => r.status === 'delivered').length} delivered)
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                <tr>
                  <th className="p-3.5">Food Batch</th>
                  <th className="p-3.5">Canteen Source</th>
                  <th className="p-3.5">NGO Destination</th>
                  <th className="p-3.5">Assigned Volunteer</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Pickup / Delivery OTP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="p-3.5 font-medium text-neutral-900">
                      {r.listingTitle} ({r.requestedQuantity} {r.unit})
                    </td>
                    <td className="p-3.5 text-neutral-600">{r.providerName}</td>
                    <td className="p-3.5 text-neutral-600">{r.ngoName}</td>
                    <td className="p-3.5 font-medium text-neutral-800">
                      {r.assignedVolunteerName || 'Unassigned'}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          r.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : r.status === 'in_transit'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : r.status === 'rejected' || r.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {r.status === 'delivered'
                          ? 'Delivered'
                          : r.status === 'in_transit'
                          ? 'In Transit'
                          : r.status === 'volunteer_assigned'
                          ? 'Volunteer Assigned'
                          : r.status === 'pending_admin_review'
                          ? 'Approved · Needs Courier'
                          : r.status === 'pending_canteen_verification'
                          ? 'Pending Canteen Approval'
                          : r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-neutral-700 tabular-nums">
                      {r.pickupOtp} / {r.deliveryOtp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: COMPLAINTS & FEEDBACK */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              Platform Complaints & Quality Reports ({feedback.length})
            </h2>
          </div>

          <div className="space-y-3">
            {feedback.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-neutral-200 p-5 shadow-2xs space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          item.type === 'complaint'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {item.type.replace('_', ' ')}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900">{item.subject}</h4>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Submitted by {item.userName} ({item.userRole.toUpperCase()}) · {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                      item.status === 'resolved'
                        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                        : 'text-amber-700 bg-amber-50 border border-amber-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                  {item.description}
                </p>

                {item.resolutionNotes ? (
                  <div className="text-xs text-emerald-800 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-200">
                    <strong>Admin Resolution Note:</strong> {item.resolutionNotes}
                  </div>
                ) : (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setResolveFbModal(item)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
                    >
                      Resolve & Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ALL REGISTERED DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">
              Registered Campus Stakeholders ({users.length})
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                <tr>
                  <th className="p-3.5">Name</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Organization / Dept</th>
                  <th className="p-3.5 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="p-3.5 font-semibold text-neutral-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-neutral-100 text-neutral-700 font-bold text-[11px] flex items-center justify-center overflow-hidden border border-neutral-200 shrink-0">
                          {u.avatarUrl ? (
                            <img
                              src={u.avatarUrl}
                              alt={u.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            u.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-neutral-100 text-neutral-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 text-neutral-600 font-mono">{u.email}</td>
                    <td className="p-3.5 text-neutral-600">{u.phone}</td>
                    <td className="p-3.5 text-neutral-700 font-medium">
                      {u.canteenName || u.ngoName || u.department || 'Sustainability Admin'}
                    </td>
                    <td className="p-3.5 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          u.verificationStatus === 'approved'
                            ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                            : 'text-amber-700 bg-amber-50 border border-amber-200'
                        }`}
                      >
                        {u.verificationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {docPreviewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-neutral-900 text-sm">
                  Document Preview: {docPreviewUser.documentName || docPreviewUser.idProofDoc || 'Registration_License.pdf'}
                </h3>
              </div>
              <button
                onClick={() => setDocPreviewUser(null)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                ✕
              </button>
            </div>

            <div className="my-4 p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-xs space-y-2">
              <div className="font-semibold text-neutral-900">
                Applicant: {docPreviewUser.name} ({docPreviewUser.role.toUpperCase()})
              </div>
              <div className="text-neutral-600">
                Official Identifier:{' '}
                {docPreviewUser.registrationNo || docPreviewUser.studentId || docPreviewUser.fssaiOrLicenseNo || 'N/A'}
              </div>
              <div className="p-6 bg-white rounded-lg border border-dashed border-neutral-300 text-center text-neutral-500">
                <FileText className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
                <span className="font-medium text-neutral-800 block">
                  {docPreviewUser.documentName || docPreviewUser.idProofDoc || 'License_Verification_Certificate.pdf'}
                </span>
                <span className="text-[11px] text-neutral-400">
                  Cryptographically signed university affiliate credential document
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDocPreviewUser(null)}
                className="px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded-lg"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  handleVerifyUser(docPreviewUser.id, 'approved');
                  setDocPreviewUser(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
              >
                Approve Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN VOLUNTEER MODAL */}
      {assignReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200">
            <h3 className="font-bold text-neutral-900 text-base">Assign Volunteer Courier</h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Select an available verified student volunteer to manage pickup and delivery.
            </p>

            <form onSubmit={handleAssignVolunteer} className="mt-4 space-y-4 text-xs">
              <div className="p-3 bg-neutral-50 rounded-xl space-y-1 border border-neutral-200">
                <div>
                  <strong>Batch:</strong> {assignReqModal.listingTitle} ({assignReqModal.requestedQuantity} {assignReqModal.unit})
                </div>
                <div>
                  <strong>Canteen:</strong> {assignReqModal.providerName}
                </div>
                <div>
                  <strong>Destination NGO:</strong> {assignReqModal.ngoName}
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  Verified Active Volunteers
                </label>
                <select
                  value={selectedVolunteerId}
                  onChange={(e) => setSelectedVolunteerId(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg bg-white"
                >
                  {verifiedVolunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.department} · {v.vehicleType?.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignReqModal(null)}
                  className="px-4 py-2 font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg"
                >
                  Confirm & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESOLVE FEEDBACK MODAL */}
      {resolveFbModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200">
            <h3 className="font-bold text-neutral-900 text-base">Resolve Report</h3>
            <p className="text-xs text-neutral-500 mt-0.5">"{resolveFbModal.subject}"</p>

            <form onSubmit={handleResolveFeedback} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  Resolution Notes (sent to reporter)
                </label>
                <textarea
                  required
                  rows={3}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Explain actions taken (e.g. food temperature check passed, delivery bag supplied)..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolveFbModal(null)}
                  className="px-4 py-2 font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Mark Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
