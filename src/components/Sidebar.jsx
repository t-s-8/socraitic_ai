import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInterviewContext } from '../context/InterviewContext';

export function Sidebar({ mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const {
    questions,
    currentIndex,
    goToQuestion,
    answers,
    resetSession
  } = useInterviewContext();

  const handleStartNew = () => {
    resetSession();
    navigate('/interview');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setMobileOpen(false);
  };

  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Nav */}
      <nav
        className={`flex flex-col h-screen w-64 fixed left-0 top-0 bg-surface-container-low p-6 gap-3 border-r border-white/5 z-50 transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* User / App Profile */}
        <div className="mb-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={displayName}
                className="w-10 h-10 rounded-full object-cover border border-primary-fixed-dim/40 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center overflow-hidden border border-white/10 shrink-0 shadow-lg shadow-amber-500/10">
                <span className="material-symbols-outlined text-primary-fixed-dim">psychology</span>
              </div>
            )}
            <div className="overflow-hidden">
              <h2 className="font-headline-md text-sm font-semibold text-on-background truncate leading-snug">
                {displayName}
              </h2>
              <p className="font-label-sm text-[11px] text-primary-fixed-dim truncate">
                {currentUser?.email || 'Executive Studio'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-1.5">
          <NavLink
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 p-2.5 rounded-xl font-body-md text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-secondary-container text-primary-fixed-dim font-bold shadow-inner'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
              }`
            }
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              dashboard
            </span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/interview"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 p-2.5 rounded-xl font-body-md text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-secondary-container text-primary-fixed-dim font-bold shadow-inner'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
              }`
            }
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              videocam
            </span>
            <span>Practice Studio</span>
          </NavLink>

          <NavLink
            to="/report/123"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 p-2.5 rounded-xl font-body-md text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-secondary-container text-primary-fixed-dim font-bold shadow-inner'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
              }`
            }
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              history
            </span>
            <span>History & Reports</span>
          </NavLink>
        </div>

        {/* Session Questions Quick Navigator */}
        {questions && questions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-white/10 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-sm text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                Active Session
              </span>
              <span className="font-label-sm text-[11px] text-primary-fixed-dim font-mono">
                {Object.keys(answers).filter((k) => answers[k]?.trim()).length}/{questions.length}
              </span>
            </div>
            <div className="space-y-1">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = Boolean(answers[q.id]?.trim());

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      goToQuestion(idx);
                      navigate('/interview');
                      setMobileOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-body-md flex items-center justify-between transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-primary/20 text-primary-fixed-dim font-semibold border border-primary-fixed-dim/30'
                        : 'text-on-surface-variant hover:bg-surface-variant/40 hover:text-on-surface'
                    }`}
                  >
                    <span className="truncate max-w-[140px]">
                      {idx + 1}. {q.topic}
                    </span>
                    {isAnswered && (
                      <span className="material-symbols-outlined text-[13px] text-emerald-400">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons: New Interview & Logout */}
        <div className="mt-auto pt-4 space-y-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleStartNew}
            className="w-full py-2.5 px-4 bg-primary text-on-primary rounded-xl font-body-md text-xs font-semibold hover:bg-primary-container transition-colors duration-200 amber-glow flex justify-center items-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>New Interview</span>
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 px-4 bg-surface-container-high hover:bg-error-container/30 hover:text-error text-on-surface-variant rounded-xl font-body-md text-xs font-medium border border-white/5 transition-all flex justify-center items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
