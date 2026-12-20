import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  KeyRound,
  Bike,
  Utensils,
  Store,
  Phone,
  ShieldAlert,
  UserCog,
  Receipt,
  X,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../services/authContext';
import { getRequests, subscribeToStore } from '../../services/storage';
import { FoodRequest } from '../../types';
import { RequestTimeline } from '../common/RequestTimeline';

interface NgoDashboardProps {
  onNavigateToMarketplace: () => void;
  onOpenFeedback: () => void;
  onOpenEditProfile?: () => void;
}

export const NgoDashboard: React.FC<NgoDashboardProps> = ({
  onNavigateToMarketplace,
  onOpenEditProfile,
}) => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [receiptReq, setReceiptReq] = useState<FoodRequest | null>(null);

  const reloadRequests = () => {
    if (currentUser) {
      const myReqs = getRequests().filter((r) => r.ngoId === currentUser.id);
      setRequests(myReqs);
    }
  };

  useEffect(() => {
    reloadRequests();
    const unsub = subscribeToStore(reloadRequests);
    return unsub;
  }, [currentUser]);

  const activeRequests = requests.filter(
    (r) => r.status !== 'delivered' && r.status !== 'cancelled' && r.status !== 'rejected'
  );
  const completedDeliveries = requests.filter((r) => r.status === 'delivered');
  const totalMealsReceived = completedDeliveries.reduce((sum, r) => sum + r.requestedQuantity, 0);

  const isPendingVerification = currentUser?.verificationStatus === 'pending';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Verification Warning Banner if Pending */}
      {isPendingVerification && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3.5">
          <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-amber-900">
              Account Registration Under Administrative Review
            </h3>
            <p className="text-xs text-amber-700 leading-relaxed">
              Your organization credentials ({currentUser?.documentName || 'charity certificate'}) have been submitted to the Campus Food Safety & Sustainability Admin. You can view listings, but requests will be fully unlocked upon admin approval.
            </p>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold overflow-hidden border border-blue-200 shrink-0">
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <HeartHandshake className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
                {currentUser?.ngoName || currentUser?.name}
              </h1>
              <span className="text-[11px] font-semibold text-blue-700">· NGO Partner</span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Contact: {currentUser?.name} · {currentUser?.phone} · Reg No:{' '}
              {currentUser?.registrationNo || 'NGO-CAMPUS-PARTNER'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {onOpenEditProfile && (
            <button
              onClick={onOpenEditProfile}
              className="px-3.5 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <UserCog className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
          <button
            onClick={onNavigateToMarketplace}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs flex items-center gap-2"
          >
            <Store className="w-4 h-4" />
            <span>Browse Available Surplus Food</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-neutral-900 tabular-nums">
            {activeRequests.length}
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">
            Active Requests in Pipeline
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {totalMealsReceived} meals
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">
            Total Food Received & Distributed
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-neutral-200 shadow-2xs">
          <div className="text-2xl font-bold text-blue-700 tabular-nums">
            {currentUser?.capacityMealsPerDay || 250} meals/day
          </div>
          <div className="text-xs text-neutral-500 mt-1 font-medium">
            Daily Shelter Feeding Capacity
          </div>
        </div>
      </div>

      {/* Active Requests Tracker */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-neutral-900">
            Active Requests & Delivery Tracking ({activeRequests.length})
          </h2>
          <span className="text-xs text-neutral-500">
            Once Canteen Staff approves your request, keep your Delivery OTP ready to share with the arriving volunteer.
          </span>
        </div>

        {activeRequests.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-neutral-200">
            <Utensils className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-neutral-900">No active food requests</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              Check the live campus board to request fresh surplus meals for your community kitchen.
            </p>
            <button
              onClick={onNavigateToMarketplace}
              className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              Go to Food Listings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeRequests.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          r.status === 'in_transit'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : r.status === 'volunteer_assigned'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : r.status === 'pending_admin_review'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {r.status === 'pending_canteen_verification'
                          ? 'Pending Canteen Approval'
                          : r.status === 'pending_admin_review'
                          ? 'Confirmed by Canteen · Assigning Courier'
                          : r.status === 'volunteer_assigned'
                          ? 'Confirmed · Volunteer Assigned'
                          : r.status === 'in_transit'
                          ? 'In Transit'
                          : r.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-base font-bold text-neutral-900">{r.listingTitle}</span>
                    </div>

                    <div className="text-xs text-neutral-600 flex flex-wrap items-center gap-3">
                      <span>
                        <strong>Quantity:</strong> {r.requestedQuantity} {r.unit}
                      </span>
                      <span>·</span>
                      <span>
                        <strong>Source:</strong> {r.providerName}
                      </span>
                      <span>·</span>
                      <span>
                        <strong>Beneficiaries:</strong> ~{r.beneficiaryCount} people
                      </span>
                    </div>

                    {/* Stage guidance / Volunteer Info */}
                    {r.status === 'pending_canteen_verification' ? (
                      <div className="text-xs text-amber-800 bg-amber-50/70 p-3 rounded-xl border border-amber-200/80">
                        Waiting for <strong>{r.providerName}</strong> to review and approve your food request.
                      </div>
                    ) : r.assignedVolunteerName ? (
                      <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 text-xs flex items-center gap-3 mt-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                          <Bike className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-neutral-900">
                            Volunteer: {r.assignedVolunteerName}
                          </div>
                          <div className="text-neutral-500 text-[11px] flex items-center gap-2">
                            <Phone className="w-3 h-3" />
                            <span>{r.assignedVolunteerPhone}</span>
                            <span>·</span>
                            <span>
                              {r.status === 'in_transit'
                                ? 'En Route to Shelter'
                                : 'Verifying Pickup OTP at Canteen'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-blue-800 bg-blue-50/60 p-3 rounded-xl border border-blue-100">
                        Approved by canteen staff! Sustainability Admin is assigning a student volunteer courier.
                      </div>
                    )}
                  </div>

                  {/* Active 4-Digit Delivery OTP Card or Pending Approval Notice */}
                  {r.status === 'pending_canteen_verification' ? (
                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-center shrink-0 w-full md:w-60 space-y-1.5">
                      <div className="text-[10px] uppercase font-bold text-amber-800 tracking-wider flex items-center justify-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-700" />
                        <span>Awaiting Canteen Approval</span>
                      </div>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Your Delivery OTP will unlock here once {r.providerName} approves this request.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 text-center shrink-0 w-full md:w-60">
                      <div className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider flex items-center justify-center gap-1">
                        <KeyRound className="w-3 h-3 text-emerald-600" />
                        <span>Your Delivery OTP</span>
                      </div>
                      <div className="text-2xl font-black text-neutral-900 font-mono tracking-widest my-1 tabular-nums">
                        {r.deliveryOtp}
                      </div>
                      <p className="text-[10px] text-neutral-500 leading-tight">
                        Share this code with the arriving volunteer to confirm shelter delivery.
                      </p>
                    </div>
                  )}
                </div>

                {/* Live 5-Stage Progress Timeline */}
                <RequestTimeline request={r} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Redistribution History */}
      <div className="space-y-4 pt-4">
        <h2 className="text-base font-bold text-neutral-900">
          Redistribution History ({completedDeliveries.length})
        </h2>

        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <tr>
                <th className="p-3.5">Food Batch</th>
                <th className="p-3.5">Canteen Source</th>
                <th className="p-3.5">Quantity</th>
                <th className="p-3.5">Courier Volunteer</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Completed Date</th>
                <th className="p-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {completedDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-neutral-500">
                    No delivered food batches recorded yet.
                  </td>
                </tr>
              ) : (
                completedDeliveries.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="p-3.5 font-semibold text-neutral-900">{r.listingTitle}</td>
                    <td className="p-3.5 text-neutral-600">{r.providerName}</td>
                    <td className="p-3.5 font-bold text-emerald-700 tabular-nums">
                      {r.requestedQuantity} {r.unit}
                    </td>
                    <td className="p-3.5 text-neutral-700">
                      {r.assignedVolunteerName || 'Student Volunteer'}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Delivered</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-neutral-500">
                      {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : 'Today'}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => setReceiptReq(r)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                      >
                        <Receipt className="w-3 h-3" />
                        <span>OTP Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VERIFIED DONATION RECEIPT MODAL */}
      {receiptReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-neutral-900 text-base">Verified Redistribution Receipt</h3>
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
                <span className="text-neutral-500">Receipt Reference</span>
                <span className="font-mono font-bold text-neutral-900">{receiptReq.id.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Food Batch</span>
                <span className="font-semibold text-neutral-900">{receiptReq.listingTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Canteen Source</span>
                <span className="font-medium text-neutral-800">{receiptReq.providerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Quantity Received</span>
                <span className="font-bold text-emerald-700">
                  {receiptReq.requestedQuantity} {receiptReq.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">People Fed</span>
                <span className="font-semibold text-neutral-900">~{receiptReq.beneficiaryCount} beneficiaries</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Courier Volunteer</span>
                <span className="font-medium text-neutral-800">{receiptReq.assignedVolunteerName}</span>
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
    </div>
  );
};
