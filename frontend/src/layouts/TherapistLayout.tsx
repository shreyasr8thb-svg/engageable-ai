import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';
import { useCollabStore } from '../stores/useCollabStore';

const THERAPIST_NAV = [
  { to: '/therapist', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/therapist/patients', label: 'My Patients', icon: Users },
  { to: '/therapist/requests', label: 'Connection Requests', icon: UserPlus },
  { to: '/therapist/observations', label: 'Home Observations', icon: ClipboardCheck },
  { to: '/therapist/messages', label: 'Messages', icon: MessageSquare },
  { to: '/therapist/planner', label: 'Session Planner', icon: BrainCircuit },
  { to: '/therapist/calendar', label: 'Appointment Calendar', icon: CalendarDays },
  { to: '/therapist/room', label: 'Interactive Therapy Room', icon: Activity },
  { to: '/therapist/analytics', label: 'Progress Analytics', icon: BarChart3 },
  { to: '/therapist/reports', label: 'Reports', icon: FileText },
  { to: '/therapist/settings', label: 'Settings', icon: Settings },
];

export const TherapistLayout: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, authSource, loginDemo, loginTherapistGoogle, logout, connections, observations } =
    useCollabStore();
  const { config, update } = useAccessibilityStore();
  const navigate = useNavigate();

  const pendingReqCount = connections.filter(
    (c) => c.therapist_id === currentUser?.id && c.status === 'pending'
  ).length;
  const unreviewedObsCount = observations.filter(
    (o) => o.therapist_id === currentUser?.id && !o.reviewed_by_therapist
  ).length;

  const handleLogout = async () => {
    await logout();
    navigate('/therapist/login');
  };

  const navContent = (
    <nav className="space-y-1" aria-label="Therapist Portal Navigation">
      {THERAPIST_NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition ${
              isActive
                ? 'bg-lavender-100 text-lavender-900 dark:bg-lavender-950/60 dark:text-lavender-100'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`
          }
        >
          <span className="flex items-center gap-2.5 truncate">
            <Icon className="w-4 h-4 shrink-0 text-lavender-600" />
            <span className="truncate">{label}</span>
          </span>
          {label === 'Connection Requests' && pendingReqCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
              {pendingReqCount}
            </span>
          )}
          {label === 'Home Observations' && unreviewedObsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-calmteal-600 text-white text-[10px] font-bold">
              {unreviewedObsCount}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-lavender-50/40 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-lavender-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-5 justify-between sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-5">
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-600 to-calmteal-500 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 dark:text-white leading-tight">EngageAble AI</div>
              <div className="text-[11px] font-semibold text-lavender-700">Therapist Clinical Portal</div>
            </div>
          </Link>

          {navContent}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {authSource === 'demo' && (
            <button
              type="button"
              onClick={() => {
                loginDemo('parent');
                navigate('/parent');
              }}
              className="w-full py-2 px-3 rounded-xl bg-lavender-50 border border-lavender-200 text-lavender-800 text-xs font-bold hover:bg-lavender-100"
            >
              Switch to Parent View (Demo)
            </button>
          )}
          <div className="px-2 space-y-0.5">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
              {currentUser?.full_name || 'Dr. Ananya Rao'}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {authSource === 'firebase_google'
                ? 'Verified via Google Auth'
                : authSource === 'supabase'
                ? 'Supabase Cloud Verified'
                : 'Simulated Demo Mode'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => update({ dark_mode: !config.dark_mode })}
              aria-label="Toggle dark mode"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              {config.dark_mode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{config.dark_mode ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-white dark:bg-slate-950 p-5 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-base text-lavender-800">Therapist Portal</span>
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {navContent}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full py-2 rounded-xl border text-rose-600 text-xs font-bold"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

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
            {authSource !== 'firebase_google' && (
              <button
                type="button"
                onClick={() => loginTherapistGoogle().catch(() => {})}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:border-lavender-400"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Google Sign-In
              </button>
            )}
            <NotificationBell />
            <Link
              to="/therapist/room"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white text-xs font-bold shadow-xs hover:opacity-95"
            >
              <Activity className="w-3.5 h-3.5" />
              Therapy Room
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
};
