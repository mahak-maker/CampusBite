import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Clock, ExternalLink, X } from 'lucide-react';
import { useAuth } from '../../services/authContext';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  subscribeToStore,
} from '../../services/storage';
import { AppNotification } from '../../types';

interface NotificationBellProps {
  onNavigateTab?: (tab: string) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'delivery' | 'verification'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const reloadNotifs = () => {
    if (currentUser) {
      setNotifications(getUserNotifications(currentUser));
    } else {
      setNotifications([]);
    }
  };

  useEffect(() => {
    reloadNotifs();
    const unsub = subscribeToStore(reloadNotifs);
    return unsub;
  }, [currentUser]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifs = notifications.filter((n) => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'delivery') return n.type === 'delivery';
    if (activeFilter === 'verification') return n.type === 'verification';
    return true;
  });

  const handleMarkAllRead = () => {
    if (currentUser) {
      markAllNotificationsAsRead(currentUser);
      reloadNotifs();
    }
  };

  const handleNotificationClick = (notif: AppNotification) => {
    markNotificationAsRead(notif.id);
    reloadNotifs();
    if (notif.linkTab && onNavigateTab) {
      onNavigateTab(notif.linkTab);
      setIsOpen(false);
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notification Center"
        className="relative p-2 text-neutral-600 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[1rem] items-center justify-center px-1 text-[10px] font-bold text-white bg-emerald-600 rounded-full tabular-nums shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-neutral-200 z-50 overflow-hidden animate-in fade-in duration-150">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 bg-neutral-50/70">
            <div>
              <div className="text-sm font-semibold text-neutral-900">Notifications</div>
              <div className="text-xs text-neutral-500">
                {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-800 font-medium px-2 py-1 hover:bg-emerald-50 rounded transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-1 px-3 py-2 bg-white border-b border-neutral-100 text-xs">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activeFilter === 'all'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveFilter('unread')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activeFilter === 'unread'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              onClick={() => setActiveFilter('delivery')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activeFilter === 'delivery'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              Deliveries
            </button>
            <button
              onClick={() => setActiveFilter('verification')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activeFilter === 'verification'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              Verifications
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-neutral-100">
            {filteredNotifs.length === 0 ? (
              <div className="py-10 text-center px-4">
                <div className="w-10 h-10 mx-auto rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-2">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="text-sm font-medium text-neutral-800">No notifications</div>
                <div className="text-xs text-neutral-500 mt-1">
                  You are completely caught up with campus food alerts.
                </div>
              </div>
            ) : (
              filteredNotifs.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 transition-colors cursor-pointer hover:bg-neutral-50 ${
                    !notif.read ? 'bg-emerald-50/40' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-semibold text-neutral-900">{notif.title}</div>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-400 shrink-0 font-mono tabular-nums">
                      <Clock className="w-3 h-3" />
                      {formatTime(notif.timestamp)}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-600 mt-1 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </div>
                  {notif.linkTab && (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium mt-1.5">
                      <span>View details</span>
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
