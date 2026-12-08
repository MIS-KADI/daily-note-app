import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthLoadingScreen() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-6 text-white select-none">
      <div className="relative flex flex-col items-center space-y-5 max-w-xs w-full text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-blue-500/30 blur-xl animate-pulse pointer-events-none" />
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-2xl border border-white/20 relative z-10 overflow-hidden">
            <img
              src="./icon-192.png"
              alt="Daily Diary"
              className="w-14 h-14 object-contain rounded-2xl"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>

        <div className="flex flex-col items-center space-y-2">
          <div className="w-8 h-8 border-4 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
          <h2 className="text-base font-bold tracking-tight text-white">
            રોજિંદી ડાયરી અને સ્માર્ટ આસિસ્ટન્ટ
          </h2>
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            <span>તમારું Google એકાઉન્ટ ચકાસી રહ્યા છીએ...</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { currentUser, authLoading } = useAuth();

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
