import React from 'react';
import { NavLink } from 'react-router-dom';
import { Brain, FileText, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-tight tracking-tight">Socratic AI</h1>
            <p className="text-xs text-indigo-400 font-medium">Interactive Technical Evaluator</p>
          </div>
        </div>

        <nav className="flex items-center space-x-2">
          <NavLink
            to="/interview"
            className={({ isActive }) =>
              `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
          >
            <Sparkles className="h-4 w-4" />
            <span>Interview Session</span>
          </NavLink>

          <NavLink
            to="/report/123"
            className={({ isActive }) =>
              `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
          >
            <FileText className="h-4 w-4" />
            <span>Sample Report</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
