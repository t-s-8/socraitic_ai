import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  subscribeToAuthState,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  logoutUser,
  isFirebaseConfigured
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const user = await signInWithEmail(email, password);
      return user;
    } catch (err) {
      setAuthError(err.message || 'Failed to sign in');
      throw err;
    }
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    setAuthError(null);
    try {
      const user = await signUpWithEmail(email, password, displayName);
      return user;
    } catch (err) {
      setAuthError(err.message || 'Failed to sign up');
      throw err;
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      return user;
    } catch (err) {
      setAuthError(err.message || 'Failed to sign in with Google');
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    try {
      await logoutUser();
    } catch (err) {
      setAuthError(err.message || 'Failed to log out');
      throw err;
    }
  }, []);

  const value = {
    currentUser,
    loading,
    authError,
    isFirebaseConfigured,
    login,
    signup,
    loginWithGoogle,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
