import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export function Sidebar({ mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();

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
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
              <span className="material-symbols-outlined text-primary-fixed-dim">psychology</span>
            </div>
            <div>
              <h2 className="font-headline-md text-base font-semibold text-primary-fixed-dim leading-snug">
                Socratic AI
              </h2>
              <p className="font-label-sm text-xs text-on-surface-variant">Executive Studio</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 flex flex-col gap-2">
          <NavLink
            to="/interview"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg font-body-md text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-secondary-container text-primary-fixed-dim font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
              }`
            }
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              videocam
            </span>
            <span>Practice Studio</span>
          </NavLink>

          <NavLink
            to="/report/123"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg font-body-md text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-secondary-container text-primary-fixed-dim font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
              }`
            }
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              history
            </span>
            <span>History & Reports</span>
          </NavLink>

          <a
            href="#analysis"
            onClick={(e) => {
              e.preventDefault();
              navigate('/report/123');
              setMobileOpen(false);
            }}
            className="flex items-center gap-3 p-3 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-all duration-200 font-body-md text-sm"
          >
            <span className="material-symbols-outlined">analytics</span>
            <span>AI Analytics</span>
          </a>

          <a
            href="#settings"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-3 p-3 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-all duration-200 font-body-md text-sm opacity-60"
          >
            <span className="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </a>
        </div>

        {/* Action Button */}
        <button
          onClick={() => {
            navigate('/interview');
            setMobileOpen(false);
          }}
          className="mt-auto w-full py-3 px-4 bg-primary text-on-primary rounded-lg font-body-md text-sm font-medium hover:bg-primary-container transition-colors duration-200 amber-glow flex justify-center items-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span className="material-symbols-outlined">add</span>
          <span>New Interview</span>
        </button>
      </nav>
    </>
  );
}
