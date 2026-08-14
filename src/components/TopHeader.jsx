import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function TopHeader({ setMobileOpen }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 w-full flex justify-between items-center px-6 h-16 bg-surface/80 backdrop-blur-xl border-b border-white/10 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden text-on-surface-variant p-2 -ml-2 cursor-pointer hover:text-white"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <h1 className="font-display-lg text-lg sm:text-xl font-bold text-primary-fixed-dim tracking-tight">
          Socratic AI Studio
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {currentUser ? (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="font-headline-md text-xs font-semibold text-on-background leading-tight">
                {displayName}
              </span>
              <span className="font-label-sm text-[10px] text-primary-fixed-dim">
                Active Session
              </span>
            </div>

            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover border border-primary-fixed-dim/40"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-surface-container-high border border-white/10 flex items-center justify-center text-primary-fixed-dim text-xs font-bold font-mono">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-on-surface-variant hover:text-error transition-colors p-1.5 rounded-lg hover:bg-surface-variant/40 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary text-on-primary font-medium hover:bg-primary-container transition-all"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
