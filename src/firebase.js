import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDCzHVsNcZ0vEaDu5BRB6-WAQ4lkem5nBY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'daily-diary-smart-assistant.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'daily-diary-smart-assistant',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'daily-diary-smart-assistant.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1381671706',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1381671706:web:8c291dbaa989dcdef082a3',
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Firebase auth persistence setup warning:', err);
  });

  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({
    prompt: 'select_account',
  });
}

export { app, auth, db, googleProvider, firebaseConfig, isFirebaseConfigured };
