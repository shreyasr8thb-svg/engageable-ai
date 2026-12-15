import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check } from 'lucide-react';
import { useCollabStore } from '../stores/useCollabStore';

export const NotificationBell: React.FC = () => {
  const { currentUser, notifications, markNotificationRead } = useCollabStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const mine = notifications.filter((n) => n.recipient_id === currentUser?.id);
  const unreadCount = mine.filter((n) => !n.is_read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open notifications"
        className="relative p-2.5 rounded-xl border border-lavender-200 bg-white dark:bg-slate-900 hover:bg-lavender-50 transition"
      >
        <Bell className="w-4 h-4 text-slate-700 dark:text-slate-200" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-calmteal-600 text-white text-[10px] font-extrabold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-lavender-200 dark:border-slate-700 shadow-xl p-3 z-50 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              Notifications ({mine.length})
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600"
            >
              Close
            </button>
          </div>
          {mine.length === 0 ? (
            <p className="text-xs text-slate-500 p-3 text-center">No notifications yet.</p>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-1.5">
              {mine.slice(0, 12).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    setOpen(false);
                    navigate(n.link_path);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition text-xs ${
                    n.is_read
                      ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-500'
                      : 'bg-lavender-50/80 dark:bg-lavender-950/30 border-lavender-200 dark:border-lavender-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span>{n.title}</span>
                    {!n.is_read && <Check className="w-3.5 h-3.5 text-calmteal-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] mt-0.5 line-clamp-2 opacity-90">{n.body}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
