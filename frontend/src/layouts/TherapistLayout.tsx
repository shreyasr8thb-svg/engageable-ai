import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpenCheck,
  CalendarClock,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';
import { useAuthStore } from '../stores/useAuthStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/therapist', label: 'CalmStep 3D Co-Pilot', icon: Activity },
  { to: '/child', label: 'Child 3D Stage', icon: Sparkles },
  { to: '/children', label: 'Children', icon: Users },
  { to: '/planner', label: 'Session Planner', icon: CalendarClock },
  { to: '/library', label: 'Activity Library', icon: BookOpenCheck },
  { to: '/analytics', label: 'Learning Analytics', icon: BarChart3 },
  { to: '/history', label: 'Session History', icon: History },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings/accessibility', label: 'Settings', icon: Settings },
];

export const TherapistLayout: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { therapist, authMode, googleLogin, logout } = useAuthStore();
  const { config, update } = useAccessibilityStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-lavender-50/60 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-lavender-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-5 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-600 to-calmteal-500 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white leading-tight">EngageAble AI</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Therapy Support</div>
            </div>
          </Link>

          <nav className="space-y-1" aria-label="Therapist navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-lavender-100 text-lavender-800 dark:bg-lavender-950/60 dark:text-lavender-200 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="rounded-2xl bg-gradient-to-br from-lavender-50 to-calmteal-50 dark:from-slate-800 dark:to-slate-800 border border-lavender-200 dark:border-slate-700 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-lavender-800 dark:text-lavender-300 mb-1">
              <Activity className="w-3.5 h-3.5" />
              <span>Hackathon Showcase</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-2.5">
              Try the live Understanding Emotions adaptive branching flow.
            </p>
            <Link
              to="/demo"
              className="block text-center text-xs font-semibold py-2 rounded-lg bg-lavender-600 text-white hover:bg-lavender-700"
            >
              Open Guided Demo
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="px-2 space-y-0.5">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {therapist?.name || 'Dr. Ananya Rao (Demo)'}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {authMode === 'google' ? 'Verified via Google Auth' : therapist?.clinic_name || 'Local Prototype Mode'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => update({ dark_mode: !config.dark_mode })}
              aria-label="Toggle dark mode"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {config.dark_mode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{config.dark_mode ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-white dark:bg-slate-950 p-5 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-bold text-lg">EngageAble AI</span>
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        isActive ? 'bg-lavender-100 text-lavender-800 font-semibold' : 'text-slate-600 dark:text-slate-300'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            <Link
              to="/demo"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-center rounded-xl bg-lavender-600 text-white text-sm font-semibold"
            >
              Guided Demo
            </Link>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-lavender-200/70 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authMode !== 'google' && (
              <button
                type="button"
                onClick={() => googleLogin().catch(() => navigate('/login'))}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                <span>Google Sign-In</span>
              </button>
            )}
            <Link
              to="/settings/ai"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-lavender-200 dark:border-slate-700 text-xs font-semibold text-lavender-700 dark:text-lavender-300 hover:bg-lavender-50 dark:hover:bg-slate-800"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI & System</span>
            </Link>
            <Link
              to="/planner"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-calmteal-600 text-white text-xs sm:text-sm font-semibold hover:bg-calmteal-700 shadow-xs"
            >
              <span>New Session</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};
