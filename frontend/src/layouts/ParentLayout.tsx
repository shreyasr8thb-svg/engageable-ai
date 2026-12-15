import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Baby,
  Calendar,
  ClipboardEdit,
  FileBarChart,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useCollabStore } from '../stores/useCollabStore';

const PARENT_NAV = [
  { to: '/parent', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/parent/child', label: 'My Child', icon: Baby },
  { to: '/parent/therapist', label: 'My Therapist', icon: UserCheck },
  { to: '/parent/observations', label: 'Daily Updates', icon: ClipboardEdit },
  { to: '/parent/messages', label: 'Messages', icon: MessageSquareHeart },
  { to: '/parent/sessions', label: 'Upcoming Sessions', icon: Calendar },
  { to: '/parent/activities', label: 'Home Activities', icon: Sparkles },
  { to: '/parent/reports', label: 'Progress Reports', icon: FileBarChart },
  { to: '/parent/settings', label: 'Settings', icon: Settings },
];

export const ParentLayout: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, authSource, loginDemo, logout, messages, conversations } = useCollabStore();
  const navigate = useNavigate();

  const myConvs = conversations.filter((c) => c.parent_id === currentUser?.id).map((c) => c.id);
  const unreadMsgs = messages.filter(
    (m) => myConvs.includes(m.conversation_id) && m.sender_role === 'therapist' && !m.read_at
  ).length;

  const handleLogout = async () => {
    await logout();
    navigate('/parent/login');
  };

  const navContent = (
    <nav className="space-y-1" aria-label="Parent Portal Navigation">
      {PARENT_NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
              isActive
                ? 'bg-lavender-100 text-lavender-900 dark:bg-lavender-950/60 dark:text-lavender-100'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Icon className="w-4 h-4 shrink-0 text-lavender-600" />
            <span>{label}</span>
          </span>
          {label === 'Messages' && unreadMsgs > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-calmteal-600 text-white text-[10px] font-bold">
              {unreadMsgs}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-lavender-50/40 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-lavender-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-5 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-600 to-calmteal-500 flex items-center justify-center text-white shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 dark:text-white leading-tight">EngageAble AI</div>
              <div className="text-[11px] font-semibold text-calmteal-700">Parent Portal</div>
            </div>
          </Link>

          {navContent}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {authSource === 'demo' && (
            <button
              type="button"
              onClick={() => {
                loginDemo('therapist');
                navigate('/therapist');
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-calmteal-50 border border-calmteal-200 text-calmteal-800 text-xs font-bold hover:bg-calmteal-100"
            >
              <Activity className="w-3.5 h-3.5" />
              Switch to Therapist View (Demo)
            </button>
          )}
          <div className="px-2">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
              {currentUser?.full_name || 'Parent'}
            </div>
            <div className="text-[11px] text-slate-500">
              {authSource === 'supabase' ? 'Supabase Cloud Verified' : 'Simulated Demo Mode'}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-white dark:bg-slate-950 p-5 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-base text-lavender-800">Parent Portal</span>
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {navContent}
            </div>
            <div className="pt-4 border-t border-slate-200 space-y-2">
              {authSource === 'demo' && (
                <button
                  type="button"
                  onClick={() => {
                    loginDemo('therapist');
                    navigate('/therapist');
                  }}
                  className="w-full py-2 rounded-xl bg-calmteal-50 text-calmteal-800 text-xs font-bold"
                >
                  Switch to Therapist View (Demo)
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 rounded-xl border text-rose-600 text-xs font-bold"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/95 dark:bg-slate-950/90 backdrop-blur border-b border-lavender-200/80 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {authSource === 'demo' && (
              <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                Local Demo Mode (Same-Browser Sync)
              </span>
            )}
            <NotificationBell />
            <Link
              to="/parent/observations"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
            >
              + Daily Update
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
};
