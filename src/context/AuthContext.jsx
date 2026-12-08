import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
} from '../firebase';
import { storageService } from '../services/storageService';
import { backupSyncService } from '../services/backupSyncService';

const AuthContext = createContext(null);

const AUTH_MESSAGES = {
  gu: {
    loginSuccess: 'લૉગિન સફળ રહ્યું!',
    loginCancelled: 'લૉગિન રદ કરવામાં આવ્યું છે.',
    popupBlocked: 'બ્રાઉઝર દ્વારા પૉપ-અપ બ્લોક થયું છે. રીડાયરેક્ટ દ્વારા લૉગિન શરૂ થઈ રહ્યું છે...',
    networkError: 'નેટવર્ક સમસ્યા છે. કૃપા કરીને તમારું ઇન્ટરનેટ કનેક્શન તપાસો.',
    unauthorizedDomain:
      'આ ડોમેન અધિકૃત નથી (Unauthorized domain). Firebase Console > Authentication > Settings > Authorized domains માં આ ડોમેન ઉમેરો.',
    notConfigured:
      'Firebase પ્રોજેક્ટ કન્ફિગર થયેલ નથી. કૃપા કરીને .env ફાઇલમાં Firebase Config ઉમેરો.',
    genericError: 'કંઈક ખોટું થયું છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.',
  },
  hi: {
    loginSuccess: 'लॉगिन सफल रहा!',
    loginCancelled: 'लॉगिन रद्द कर दिया गया है।',
    popupBlocked: 'पॉप-अप ब्लॉक हो गया है। रीडायरेक्ट के ज़रिए लॉगिन शुरू हो रहा है...',
    networkError: 'नेटवर्क समस्या है। कृपया अपना इंटरनेट कनेक्शन जांचें।',
    unauthorizedDomain:
      'यह डोमेन अधिकृत नहीं है (Unauthorized domain)। कृपया Firebase Console में Authorized domains जोड़ें।',
    notConfigured:
      'Firebase कॉन्फ़िगर नहीं है। कृपया .env फ़ाइल में Firebase Config जोड़ें।',
    genericError: 'कुछ गलत हो गया है। कृपया पुनः प्रयास करें।',
  },
  en: {
    loginSuccess: 'Login successful!',
    loginCancelled: 'Login cancelled.',
    popupBlocked: 'Popup was blocked by browser. Switching to redirect sign-in...',
    networkError: 'Network error. Please check your internet connection.',
    unauthorizedDomain:
      'Unauthorized domain. Please add this domain in Firebase Console > Authentication > Authorized domains.',
    notConfigured: 'Firebase is not configured. Please add your Firebase keys in .env.',
    genericError: 'Something went wrong. Please try again.',
  },
};

function getFriendlyErrorMessage(error, lang = 'gu') {
  const msgs = AUTH_MESSAGES[lang] || AUTH_MESSAGES.gu;
  const code = error?.code || '';
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/user-cancelled'
  ) {
    return msgs.loginCancelled;
  }
  if (code === 'auth/popup-blocked') {
    return msgs.popupBlocked;
  }
  if (code === 'auth/network-request-failed') {
    return msgs.networkError;
  }
  if (code === 'auth/unauthorized-domain') {
    return msgs.unauthorizedDomain;
  }
  return msgs.genericError;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfileDoc, setUserProfileDoc] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const loginInFlightRef = useRef(false);
  const syncedUidRef = useRef(null);

  const getLang = () => storageService.getLanguage() || 'gu';

  const syncUserToFirestoreAndLocal = useCallback(async (firebaseUser) => {
    if (!firebaseUser) return;

    const cleanEmail = (firebaseUser.email || '').trim().toLowerCase();
    const displayName = firebaseUser.displayName || (cleanEmail ? cleanEmail.split('@')[0] : '');
    const photoURL = firebaseUser.photoURL || '';
    const uid = firebaseUser.uid;

    // 1. Update local storage user profile without wiping unrelated fields (mobile, dob, upiId, pin, etc.)
    const currentLocalProfile = storageService.getUserProfile() || {};
    const prevLocalEmail = backupSyncService.normalizeEmail(currentLocalProfile.email);

    if (cleanEmail && prevLocalEmail !== cleanEmail) {
      // Switching to or signing into a specific Google account: restore if backup exists, else keep/bind
      await backupSyncService.loginWithEmail(cleanEmail);
    }

    const latestLocalProfile = storageService.getUserProfile() || {};
    const mergedProfile = {
      ...latestLocalProfile,
      uid,
      name: latestLocalProfile.name || displayName,
      displayName,
      email: cleanEmail || latestLocalProfile.email || '',
      photoURL,
      isRegistered: true,
    };
    storageService.saveUserProfile(mergedProfile);
    backupSyncService.setActiveSession({
      uid,
      email: cleanEmail,
      isLoggedIn: true,
      lastLoginAt: new Date().toISOString(),
    });

    // Notify App state listeners so tabs immediately reflect synced user & restored records
    window.dispatchEvent(
      new CustomEvent('daily_diary_auth_synced', {
        detail: { uid, email: cleanEmail, user: mergedProfile },
      })
    );

    // 2. Create or update users/{uid} in Firestore cleanly with { merge: true }
    if (db && syncedUidRef.current !== uid) {
      syncedUidRef.current = uid;
      try {
        const userDocRef = doc(db, 'users', uid);
        await setDoc(
          userDocRef,
          {
            uid,
            displayName,
            email: firebaseUser.email || '',
            photoURL,
            lastLoginAt: serverTimestamp(),
          },
          { merge: true }
        );
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          setUserProfileDoc(snap.data());
        }
      } catch (err) {
        console.warn('Firestore user profile sync warning:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    // Ensure local persistence across browser refreshes
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn('Persistence warning:', err);
    });

    // Handle redirect fallback result (when popup was blocked or mobile redirect used)
    getRedirectResult(auth)
      .then((result) => {
        if (!isMounted) return;
        if (result?.user) {
          const lang = getLang();
          setAuthSuccess((AUTH_MESSAGES[lang] || AUTH_MESSAGES.gu).loginSuccess);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        const lang = getLang();
        setAuthError(getFriendlyErrorMessage(err, lang));
      });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted) return;

      if (firebaseUser) {
        setCurrentUser(firebaseUser);
        await syncUserToFirestoreAndLocal(firebaseUser);
      } else {
        syncedUidRef.current = null;
        setCurrentUser(null);
        setUserProfileDoc(null);
      }

      if (isMounted) {
        setAuthLoading(false);
        loginInFlightRef.current = false;
        setIsSigningIn(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [syncUserToFirestoreAndLocal]);

  const loginWithGoogle = useCallback(async (langOverride) => {
    const lang = langOverride || getLang();
    const msgs = AUTH_MESSAGES[lang] || AUTH_MESSAGES.gu;

    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError(msgs.notConfigured);
      return { success: false, error: msgs.notConfigured };
    }

    // Prevent duplicate concurrent login requests
    if (loginInFlightRef.current) {
      return { success: false, error: 'Login already in progress' };
    }

    loginInFlightRef.current = true;
    setIsSigningIn(true);
    setAuthError('');
    setAuthSuccess('');

    try {
      await setPersistence(auth, browserLocalPersistence);
      const result = await signInWithPopup(auth, googleProvider);
      setAuthSuccess(msgs.loginSuccess);
      return { success: true, user: result.user };
    } catch (err) {
      const code = err?.code || '';
      const friendly = getFriendlyErrorMessage(err, lang);

      // Automatic redirect login fallback if popup is blocked or unsupported in embedded browsers
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        setAuthError(msgs.popupBlocked);
        try {
          await signInWithRedirect(auth, googleProvider);
          return { success: false, redirected: true };
        } catch (redirectErr) {
          const redirectMsg = getFriendlyErrorMessage(redirectErr, lang);
          setAuthError(redirectMsg);
          return { success: false, error: redirectMsg };
        } finally {
          loginInFlightRef.current = false;
          setIsSigningIn(false);
        }
      }

      setAuthError(friendly);
      return { success: false, error: friendly };
    } finally {
      loginInFlightRef.current = false;
      setIsSigningIn(false);
    }
  }, []);

  const logoutUser = useCallback(async (currentPayload = null) => {
    setAuthError('');
    setAuthSuccess('');

    try {
      await backupSyncService.logoutUser(currentPayload);
    } catch (err) {
      console.warn('Local backup snapshot on logout warning:', err);
    }

    if (auth) {
      await signOut(auth);
    }

    syncedUidRef.current = null;
    setCurrentUser(null);
    setUserProfileDoc(null);
    window.dispatchEvent(new CustomEvent('daily_diary_auth_logged_out'));
  }, []);

  const clearAuthMessages = useCallback(() => {
    setAuthError('');
    setAuthSuccess('');
  }, []);

  const value = {
    currentUser,
    userProfileDoc,
    authLoading,
    isSigningIn,
    authError,
    authSuccess,
    isFirebaseConfigured,
    loginWithGoogle,
    logoutUser,
    clearAuthMessages,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
