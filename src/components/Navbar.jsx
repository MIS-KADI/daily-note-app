import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Calculator,
  Lock,
  Volume2,
  Sun,
  Moon,
  ShoppingBag,
  ShieldAlert,
  Globe,
  Image as ImageIcon,
  FileText,
  ChevronDown,
  UserCheck,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { t } from '../services/i18n';

export default function Navbar({
  user,
  authUser,
  lang = 'gu',
  theme = 'light',
  onToggleTheme,
  onOpenLanguage,
  onOpenCalculator,
  onOpenShopping,
  onOpenEmergency,
  onOpenPhotoGallery,
  onOpenPdfScanner,
  onGoProfile,
  onGoDashboard,
  onLogout,
  onTestAlarm,
  onLockApp,
  activeAlarmCount = 0,
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dropdownRef = useRef(null);

  const displayName =
    authUser?.displayName ||
    user?.displayName ||
    user?.name ||
    (authUser?.email ? authUser.email.split('@')[0] : user?.email ? user.email.split('@')[0] : '') ||
    (lang === 'gu' ? 'યુઝર' : lang === 'hi' ? 'यूज़र' : 'User');
  const displayEmail = authUser?.email || user?.email || '';
  const photoURL = !imgError ? (authUser?.photoURL || user?.photoURL || '') : '';

  useEffect(() => {
    setImgError(false);
  }, [authUser?.photoURL, user?.photoURL]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleRequestNotification = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      notificationService.send(
        lang === 'hi' ? 'सूचनाएं सक्रिय हो गईं!' : lang === 'en' ? 'Notifications Enabled!' : 'નોટિફિકેશન સક્રિય થઈ ગઈ!',
        {
          body:
            lang === 'hi'
              ? 'समय पर अलार्म और रिमाइंडर मिलेंगे।'
              : lang === 'en'
              ? 'You will receive timely alarms and reminders.'
              : 'તમારા રીમાઇન્ડર્સ અને દવાઓનું એલાર્મ સમયસર મળશે.',
        }
      );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 py-2 shadow-xs w-full max-w-full overflow-visible">
      <div className="flex items-center justify-between w-full gap-1.5">
        {/* Brand Logo & Authenticated Google User Profile Dropdown */}
        <div className="flex items-center gap-1.5 shrink-0 relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={onGoDashboard}
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/25 text-sm select-none cursor-pointer"
            title="Daily Diary & Smart Assistant"
          >
            📔
          </button>

          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-1.5 text-[11px] font-bold pl-1 pr-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition active:scale-95 cursor-pointer"
            title={displayEmail || displayName}
            aria-expanded={isDropdownOpen}
            aria-haspopup="menu"
          >
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                onError={() => setImgError(true)}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover border border-white shadow-2xs shrink-0"
              />
            ) : (
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="hidden xs:inline max-w-[85px] sm:max-w-[130px] truncate text-[11px]">
              {displayName}
            </span>
            <ChevronDown
              size={13}
              className={`text-blue-600 dark:text-blue-300 transition-transform ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Header Profile Dropdown Menu */}
          {isDropdownOpen && (
            <div
              role="menu"
              className="absolute left-0 top-11 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    onError={() => setImgError(true)}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm font-black shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-800 dark:text-white truncate">
                    {displayName}
                  </p>
                  {displayEmail && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {displayEmail}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    if (onGoProfile) onGoProfile();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 transition text-left cursor-pointer"
                >
                  <UserCheck size={15} className="text-blue-600 shrink-0" />
                  <span>
                    {lang === 'gu'
                      ? 'My Profile (મારી પ્રોફાઇલ)'
                      : lang === 'hi'
                      ? 'My Profile (मेरी प्रोफ़ाइल)'
                      : 'My Profile'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    if (onGoDashboard) onGoDashboard();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-700 dark:hover:text-indigo-300 transition text-left cursor-pointer"
                >
                  <LayoutDashboard size={15} className="text-indigo-600 shrink-0" />
                  <span>
                    {lang === 'gu'
                      ? 'Dashboard (ડેશબોર્ડ)'
                      : lang === 'hi'
                      ? 'Dashboard (डैशबोर्ड)'
                      : 'Dashboard'}
                  </span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    if (onLogout) onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition text-left cursor-pointer"
                >
                  <LogOut size={15} className="shrink-0" />
                  <span>
                    {lang === 'gu'
                      ? 'Logout (લૉગઆઉટ)'
                      : lang === 'hi'
                      ? 'Logout (लॉगआउट)'
                      : 'Logout'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Controls - Compact & Clean */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Language Selector Button */}
          <button
            onClick={onOpenLanguage}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition active:scale-95 flex items-center gap-0.5 text-[11px] font-bold"
            title={t('language', lang)}
          >
            <Globe size={15} className="text-blue-600" />
            <span className="uppercase text-[10px]">{lang}</span>
          </button>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition active:scale-95"
            title={theme === 'dark' ? t('light_mode', lang) : t('dark_mode', lang)}
          >
            {theme === 'dark' ? (
              <Sun size={15} className="text-amber-400" />
            ) : (
              <Moon size={15} className="text-indigo-600" />
            )}
          </button>

          {/* Photo Gallery Quick Access */}
          <button
            onClick={onOpenPhotoGallery}
            className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 transition active:scale-95"
            title={lang === 'gu' ? '📸 ફોટો ગેલેરી' : lang === 'hi' ? '📸 फ़ोटो गैलरी' : '📸 Photo Gallery'}
          >
            <ImageIcon size={15} />
          </button>

          {/* PDF Document Scanner Quick Access */}
          {onOpenPdfScanner && (
            <button
              onClick={onOpenPdfScanner}
              className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 transition active:scale-95"
              title={lang === 'gu' ? '📄 PDF સ્કેનર' : lang === 'hi' ? '📄 PDF स्कैनर' : '📄 PDF Scanner'}
            >
              <FileText size={15} />
            </button>
          )}

          {/* Shopping Quick Access */}
          <button
            onClick={onOpenShopping}
            className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 transition active:scale-95"
            title={t('btn_shopping', lang)}
          >
            <ShoppingBag size={15} />
          </button>

          {/* Quick Calculator */}
          <button
            onClick={onOpenCalculator}
            className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 transition active:scale-95"
            title={t('btn_calculator', lang)}
          >
            <Calculator size={15} />
          </button>

          {/* Emergency Helpline */}
          <button
            onClick={onOpenEmergency}
            className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/60 transition active:scale-95"
            title={t('btn_emergency', lang)}
          >
            <ShieldAlert size={15} />
          </button>

          {/* Quick Alarm Ringtone Test Button */}
          <button
            onClick={onTestAlarm}
            className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 transition active:scale-95"
            title={lang === 'gu' ? 'એલાર્મ રિંગટોન ચેક કરો' : lang === 'hi' ? 'अलार्म रिंगटोन चेक करें' : 'Alarm Ringtone Test'}
          >
            <Volume2 size={15} />
          </button>

          {/* Notification Permission Button */}
          <button
            onClick={handleRequestNotification}
            className={`p-1.5 rounded-lg border transition active:scale-95 relative ${
              notificationService.hasPermission()
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title={lang === 'gu' ? 'નોટિફિકેશન સેટિંગ્સ' : lang === 'hi' ? 'सूचनाएं सेटिंग्स' : 'Notification Settings'}
          >
            <Bell size={15} />
            {activeAlarmCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 text-white rounded-full text-[8px] font-bold flex items-center justify-center animate-pulse">
                {activeAlarmCount}
              </span>
            )}
          </button>

          {/* Lock App */}
          <button
            onClick={onLockApp}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition active:scale-95"
            title={lang === 'gu' ? 'એપ લૉક કરો' : lang === 'hi' ? 'ऐप लॉक करें' : 'Lock App'}
          >
            <Lock size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}
