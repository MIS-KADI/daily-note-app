import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function GoogleLogoSvg() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#FFC107"
        d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
      />
      <path
        fill="#FF3D00"
        d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
      />
      <path
        fill="#1976D2"
        d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const {
    loginWithGoogle,
    isSigningIn,
    authError,
    authSuccess,
  } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    const res = await loginWithGoogle('gu');
    if (res?.success) {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 flex items-center justify-center p-4 sm:p-6 md:p-8 select-none">
      {/* Decorative Responsive Background Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-white/10 backdrop-blur-xl">
        {/* Left Brand Showcase Panel (Visible elegantly above card on mobile, left column on desktop) */}
        <div className="p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-600/90 via-indigo-700/90 to-slate-900/95 text-white flex flex-col justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg overflow-hidden shrink-0">
              <img
                src="./icon-192.png"
                alt="Daily Diary Logo"
                className="w-11 h-11 object-contain rounded-xl"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider text-blue-100 border border-white/20 mb-1">
                <Sparkles size={11} />
                Daily Diary & Smart Assistant
              </span>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug">
                રોજિંદી ડાયરી અને સ્માર્ટ આસિસ્ટન્ટ
              </h1>
            </div>
          </div>

          <div className="space-y-3 my-auto">
            <h2 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
              અમારી એપ્લિકેશનમાં આપનું સ્વાગત છે
            </h2>
            <p className="text-sm sm:text-base text-blue-100/95 leading-relaxed font-medium">
              તમારા Google Account દ્વારા સરળતાથી Login કરો.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 text-[11px] font-semibold text-blue-50">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 border border-white/10">
              <ShieldCheck size={15} className="text-emerald-300 shrink-0" />
              <span>સુરક્ષિત Firebase Login</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 border border-white/10">
              <Lock size={15} className="text-amber-300 shrink-0" />
              <span>ખાનગી ડેટા સુરક્ષા</span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Action Card */}
        <div className="p-6 sm:p-8 lg:p-10 bg-white dark:bg-slate-900 flex flex-col justify-center space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 mb-1">
              <Lock size={22} />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              અમારી એપ્લિકેશનમાં આપનું સ્વાગત છે
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              તમારા Google Account દ્વારા સરળતાથી Login કરો.
            </p>
          </div>

          {/* Friendly Gujarati Status Alerts */}
          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold leading-relaxed animate-in fade-in"
            >
              <AlertCircle size={17} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold leading-relaxed animate-in fade-in"
            >
              <CheckCircle2 size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{authSuccess}</span>
            </div>
          )}

          {/* Continue with Google Button */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              className="w-full py-3.5 px-5 rounded-2xl bg-white hover:bg-slate-50 active:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-sm sm:text-base border-2 border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all transform active:scale-[0.99] flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSigningIn ? (
                <>
                  <div className="w-5 h-5 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin shrink-0" />
                  <span>લૉગિન થઈ રહ્યું છે...</span>
                </>
              ) : (
                <>
                  <GoogleLogoSvg />
                  <span>Google થી Login કરો</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 leading-relaxed">
              દરેક માન્ય Google Account વડે તરત જ ડેશબોર્ડની સીધી એક્સેસ મળશે.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
