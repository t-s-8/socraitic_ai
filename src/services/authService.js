import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId
);

let app = null;
let auth = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} else {
  console.warn(
    '[Socratic AI Auth] Firebase credentials missing from .env (VITE_FIREBASE_API_KEY, etc). Running in local simulation mode for instant prototyping.'
  );
}

// Local mock storage helper for demo mode
const LOCAL_STORAGE_USER_KEY = 'socratic_ai_simulated_user';
const mockAuthListeners = new Set();

function getSimulatedUser() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSimulatedUser(user) {
  if (user) {
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
  }
  mockAuthListeners.forEach((cb) => cb(user));
}

/**
 * Sign up a new user with Email and Password
 * @param {string} email
 * @param {string} password
 * @param {string} [displayName]
 */
export async function signUpWithEmail(email, password, displayName = '') {
  if (isFirebaseConfigured && auth) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
    return userCredential.user;
  }

  // Simulated fallback for immediate local testing
  await new Promise((resolve) => setTimeout(resolve, 400));
  const mockUser = {
    uid: 'mock-uid-' + Date.now(),
    email,
    displayName: displayName || email.split('@')[0],
    photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
    emailVerified: true
  };
  setSimulatedUser(mockUser);
  return mockUser;
}

/**
 * Sign in existing user with Email and Password
 * @param {string} email
 * @param {string} password
 */
export async function signInWithEmail(email, password) {
  if (isFirebaseConfigured && auth) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  }

  // Simulated fallback for immediate local testing
  await new Promise((resolve) => setTimeout(resolve, 400));
  const mockUser = {
    uid: 'mock-uid-' + (email.includes('test') ? 'test-user' : Date.now()),
    email,
    displayName: email.split('@')[0],
    photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
    emailVerified: true
  };
  setSimulatedUser(mockUser);
  return mockUser;
}

/**
 * Sign in with Google (OAuth Popup)
 */
export async function signInWithGoogle() {
  if (isFirebaseConfigured && auth && googleProvider) {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }

  // Simulated Google Auth for immediate local testing
  await new Promise((resolve) => setTimeout(resolve, 400));
  const mockUser = {
    uid: 'mock-google-user-' + Date.now(),
    email: 'candidate.google@example.com',
    displayName: 'Alex Morgan',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    emailVerified: true
  };
  setSimulatedUser(mockUser);
  return mockUser;
}

/**
 * Log out currently authenticated user
 */
export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }

  // Simulated fallback
  setSimulatedUser(null);
}

/**
 * Subscribe to authentication state changes
 * @param {(user: any) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function subscribeToAuthState(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, callback);
  }

  // Simulated state subscriber
  mockAuthListeners.add(callback);
  callback(getSimulatedUser());
  return () => {
    mockAuthListeners.delete(callback);
  };
}

export { auth, app };
