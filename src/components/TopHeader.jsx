import React from 'react';

export function TopHeader({ setMobileOpen }) {
  return (
    <header className="sticky top-0 w-full flex justify-between items-center px-6 h-16 bg-surface/80 backdrop-blur-xl border-b border-white/10 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden text-on-surface-variant p-2 -ml-2 cursor-pointer hover:text-white"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <h1 className="font-display-lg text-xl font-bold text-primary-fixed-dim tracking-tight">
          Interview Studio
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button className="text-on-surface-variant font-medium hover:text-primary-fixed transition-colors duration-200 cursor-pointer active:opacity-80 p-2 rounded-lg hover:bg-surface-variant/40">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button className="text-on-surface-variant font-medium hover:text-primary-fixed transition-colors duration-200 cursor-pointer active:opacity-80 p-2 rounded-lg hover:bg-surface-variant/40">
          <span className="material-symbols-outlined">account_circle</span>
        </button>
      </div>
    </header>
  );
}
