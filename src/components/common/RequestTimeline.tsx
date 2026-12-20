import React from 'react';
import { Check, Clock, XCircle } from 'lucide-react';
import { FoodRequest } from '../../types';

interface RequestTimelineProps {
  request: FoodRequest;
}

export const RequestTimeline: React.FC<RequestTimelineProps> = ({ request }) => {
  if (request.status === 'cancelled' || request.status === 'rejected') {
    return (
      <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200/70">
        <XCircle className="w-4 h-4 shrink-0" />
        <span>
          {request.status === 'rejected' ? 'Declined' : 'Cancelled'}
          {request.rejectionReason ? `: ${request.rejectionReason}` : ''}
        </span>
      </div>
    );
  }

  const stageIndex =
    request.status === 'pending_canteen_verification'
      ? 0
      : request.status === 'pending_admin_review' || request.status === 'approved'
      ? 1
      : request.status === 'volunteer_assigned'
      ? 2
      : request.status === 'in_transit'
      ? 3
      : 4;

  const steps = [
    { label: 'NGO Requested', done: true },
    { label: 'Canteen Approved', done: stageIndex >= 1 },
    { label: 'Courier Assigned', done: stageIndex >= 2 },
    { label: 'Pickup OTP Handover', done: stageIndex >= 3 },
    { label: 'Delivered', done: stageIndex >= 4 },
  ];

  return (
    <div className="pt-2">
      <div className="grid grid-cols-5 gap-1.5">
        {steps.map((step, idx) => {
          const isCurrent = idx === stageIndex + 1 && stageIndex < 4;
          return (
            <div key={step.label} className="space-y-1">
              <div className="flex items-center gap-1">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${
                    step.done
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                  }`}
                >
                  {step.done ? <Check className="w-2.5 h-2.5" /> : isCurrent ? <Clock className="w-2.5 h-2.5" /> : idx + 1}
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 rounded-full ${
                      steps[idx + 1].done ? 'bg-emerald-500' : 'bg-neutral-200'
                    }`}
                  />
                )}
              </div>
              <div
                className={`text-[10px] leading-tight ${
                  step.done
                    ? 'text-neutral-800 font-semibold'
                    : isCurrent
                    ? 'text-amber-700 font-medium'
                    : 'text-neutral-400'
                }`}
              >
                {step.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
