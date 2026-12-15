import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useCollabStore } from '../stores/useCollabStore';
import type { UserRole } from '../types/collab';

export const ProtectedRoute: React.FC<{
  allowedRole: UserRole;
  children: React.ReactNode;
}> = ({ allowedRole, children }) => {
  const { currentUser } = useCollabStore();

  if (!currentUser) {
    return (
      <Navigate
        to={allowedRole === 'parent' ? '/parent/login' : '/therapist/login'}
        replace
      />
    );
  }

  if (currentUser.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-lavender-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border-2 border-rose-200 p-6 text-center space-y-4 shadow-sm">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-slate-900">Role Access Restricted</h1>
          <p className="text-sm text-slate-600">
            You are currently signed in to the{' '}
            <strong className="capitalize">{currentUser.role}</strong> portal. Parents cannot open
            therapist clinical routes, and therapists can only access connected patient records.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link
              to={currentUser.role === 'parent' ? '/parent' : '/therapist'}
              className="px-4 py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-bold hover:bg-lavender-700"
            >
              Return to {currentUser.role === 'parent' ? 'Parent' : 'Therapist'} Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
