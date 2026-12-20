import React, { useState } from 'react';
import { X, Send, AlertTriangle, MessageSquare, CheckCircle } from 'lucide-react';
import { useAuth } from '../../services/authContext';
import { submitFeedback } from '../../services/storage';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [type, setType] = useState<'feedback' | 'complaint' | 'food_quality_issue' | 'delivery_delay'>('feedback');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !subject.trim() || !description.trim()) return;

    submitFeedback({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      userEmail: currentUser.email,
      type,
      subject: subject.trim(),
      description: description.trim(),
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSubject('');
      setDescription('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-base">Submit Feedback & Reports</h3>
              <p className="text-xs text-neutral-500">Sent directly to Campus Food Safety & Sustainability Admin</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3 animate-bounce" />
            <h4 className="text-base font-semibold text-neutral-900">Report Successfully Logged</h4>
            <p className="text-xs text-neutral-600 mt-1">
              Thank you for keeping CampusBite accountable. The admin committee has received your submission.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                Feedback Category
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setType('feedback')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    type === 'feedback'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  General Feedback & Praise
                </button>
                <button
                  type="button"
                  onClick={() => setType('food_quality_issue')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    type === 'food_quality_issue'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Food Safety or Packaging Issue
                </button>
                <button
                  type="button"
                  onClick={() => setType('delivery_delay')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    type === 'delivery_delay'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Delivery Delay or Missed Slot
                </button>
                <button
                  type="button"
                  onClick={() => setType('complaint')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    type === 'complaint'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Formal Grievance / Complaint
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your note or incident"
                className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Detailed Description
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include batch ID, dining location, time, or specific circumstances..."
                className="w-full text-xs px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                Submit to Admin
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
