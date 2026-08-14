import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInterviewContext } from '../context/InterviewContext';
import { getUserHistory } from '../services/dbService';

export function DashboardPage() {
  const { currentUser } = useAuth();
  const { resetSession } = useInterviewContext();
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = currentUser?.uid || 'guest-candidate';
  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

  // 8 Required Learning Path Categories
  const CATEGORIES = [
    {
      id: 'web-dev',
      name: 'Web Development',
      icon: 'language',
      description: 'React internals, Browser Event Loop, Modern CSS architecture, and Full-Stack APIs.',
      badge: 'Frontend & Full-Stack',
      gradient: 'from-amber-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-primary-fixed-dim/50'
    },
    {
      id: 'ai-ml',
      name: 'AI & ML',
      icon: 'psychology',
      description: 'Self-Attention mechanics, Transformer architectures, ResNets, and deep learning backprop.',
      badge: 'GenAI & Neural Nets',
      gradient: 'from-purple-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-purple-400/50'
    },
    {
      id: 'dsa',
      name: 'DSA',
      icon: 'account_tree',
      description: 'LRU caches, graph algorithms, Dijkstra/A* pathfinding, and dynamic programming.',
      badge: 'Algorithms & Complexity',
      gradient: 'from-blue-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-blue-400/50'
    },
    {
      id: 'data-science',
      name: 'Data Science',
      icon: 'analytics',
      description: 'Bias-variance tradeoffs, L1/L2 regularization, ROC vs PR-AUC, and feature engineering.',
      badge: 'Statistics & Analytics',
      gradient: 'from-emerald-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-emerald-400/50'
    },
    {
      id: 'c-lang',
      name: 'C',
      icon: 'memory',
      description: 'Pointer arithmetic, stack vs heap allocation, dynamic memory malloc/free, and undefined behavior.',
      badge: 'Low-Level Systems',
      gradient: 'from-cyan-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-cyan-400/50'
    },
    {
      id: 'cpp-lang',
      name: 'C++',
      icon: 'terminal',
      description: 'Modern RAII idioms, smart pointers (unique/shared), move semantics, and rvalue references.',
      badge: 'High Performance OOP',
      gradient: 'from-indigo-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-indigo-400/50'
    },
    {
      id: 'java-lang',
      name: 'Java',
      icon: 'coffee',
      description: 'JVM garbage collection (Eden/Survivor/Tenured), volatile memory visibility, and multithreading.',
      badge: 'Enterprise Architecture',
      gradient: 'from-orange-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-orange-400/50'
    },
    {
      id: 'python-lang',
      name: 'Python',
      icon: 'code',
      description: 'CPython GIL mechanics, memory reference counting, generator yield states, and async event loops.',
      badge: 'Scripting & AI Tooling',
      gradient: 'from-yellow-500/20 via-primary/10 to-transparent',
      borderColor: 'group-hover:border-yellow-400/50'
    }
  ];

  // Fetch session history from dbService using getUserHistory
  useEffect(() => {
    let isMounted = true;

    async function fetchSessionHistory() {
      try {
        setLoading(true);
        setError(null);
        const data = await getUserHistory(userId);
        if (isMounted) {
          setHistory(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load past sessions:', err);
        if (isMounted) {
          setError('Could not load past sessions. Please try again.');
          setLoading(false);
        }
      }
    }

    fetchSessionHistory();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  /**
   * Handle navigating to InterviewPage with selected category
   * Passes path as both URL search parameter (?category=...) and route state
   */
  const handleCategorySelect = (categoryName) => {
    resetSession(categoryName);
    navigate(`/interview?category=${encodeURIComponent(categoryName)}`, {
      state: { category: categoryName }
    });
  };

  const handleCardClick = (id) => {
    navigate(`/report/${id}`);
  };

  const formatTimer = (secs) => {
    if (!secs) return '5m 00s';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Recent';
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-[1200px] w-full mx-auto p-4 md:p-10 space-y-10">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 md:p-8 rounded-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2 z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary-fixed-dim font-label-sm text-xs font-semibold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim shadow-[0_0_6px_rgba(255,186,56,0.8)]" />
            Socratic Learning Tracks
          </div>
          <h1 className="font-display-lg text-2xl md:text-4xl font-extrabold text-on-background tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
            Select a specialized technical path below to begin a live Socratic interview simulation with Gemini 3.7 Flash.
          </p>
        </div>

        {/* Ambient background glow */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Dynamic Learning Paths Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">category</span>
            <h2 className="font-headline-lg text-xl md:text-2xl font-bold text-on-background">
              Choose a Learning Path
            </h2>
          </div>
          <span className="font-label-sm text-xs text-on-surface-variant bg-surface-container px-3 py-1 rounded-lg border border-white/5">
            8 Specialized Domains
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategorySelect(cat.name)}
              className={`glass-panel p-5 md:p-6 rounded-2xl border border-white/10 ${cat.borderColor} hover:bg-surface-variant/40 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4 shadow-xl hover:-translate-y-1 group relative overflow-hidden`}
            >
              {/* Subtle category gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-40 group-hover:opacity-70 transition-opacity pointer-events-none`} />

              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-fixed-dim border border-white/10 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                  </div>
                  <span className="font-label-sm text-[10px] uppercase font-bold text-on-surface-variant bg-surface-container-high px-2.5 py-1 rounded-md border border-white/5">
                    {cat.badge}
                  </span>
                </div>

                <div>
                  <h3 className="font-headline-md text-lg font-bold text-on-background group-hover:text-primary-fixed-dim transition-colors">
                    {cat.name}
                  </h3>
                  <p className="font-body-md text-xs text-on-surface-variant leading-relaxed line-clamp-3 mt-1.5">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-primary-fixed-dim font-medium relative z-10">
                <span>Start Practice Track</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1.5 transition-transform">
                  arrow_forward
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Past Sessions / History Section */}
      <div className="space-y-5 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">history</span>
            <h2 className="font-headline-lg text-xl md:text-2xl font-bold text-on-background">
              Session History
            </h2>
          </div>
          <span className="font-label-sm text-xs text-on-surface-variant bg-surface-container px-3 py-1 rounded-lg border border-white/5">
            {history.length} Sessions Completed
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
            <p className="font-body-md text-sm text-on-surface-variant">
              Fetching session records from database...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 bg-error-container/30 border border-error/40 rounded-xl text-xs text-on-error-container">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && history.length === 0 && (
          <div className="glass-panel p-12 rounded-2xl text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-surface-container-high border border-white/10 flex items-center justify-center mx-auto text-primary-fixed-dim">
              <span className="material-symbols-outlined text-3xl">psychology</span>
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-headline-md text-lg font-bold text-on-background">No Sessions Yet</h3>
              <p className="font-body-md text-sm text-on-surface-variant">
                Select one of the learning paths above to launch your first AI-evaluated Socratic session.
              </p>
            </div>
          </div>
        )}

        {/* Summary Cards Grid */}
        {!loading && history.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {history.map((item) => {
              const score = item.totalScore || item.overallScore || 85;
              const isHigh = score >= 90;
              const isMedium = score >= 75 && score < 90;

              return (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item.id)}
                  className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-primary-fixed-dim/40 hover:bg-surface-variant/30 transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-4 shadow-xl group"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-label-sm text-[11px] text-primary-fixed-dim font-semibold uppercase tracking-wider">
                          {formatDate(item.date || item.timestamp)}
                        </span>
                        <span className="text-on-surface-variant text-xs">•</span>
                        <span className="font-label-sm text-[11px] text-on-surface-variant">
                          Duration: {formatTimer(item.timer)}
                        </span>
                      </div>
                      <h3 className="font-headline-md text-base md:text-lg font-bold text-on-background group-hover:text-primary-fixed-dim transition-colors line-clamp-1">
                        {item.role || `${item.topic || 'Software Engineering'} Socratic Session`}
                      </h3>
                    </div>

                    {/* Score Badge */}
                    <div className={`px-3 py-1.5 rounded-xl font-display-lg text-sm font-bold flex items-center gap-1 border shrink-0 ${
                      isHigh
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                        : isMedium
                        ? 'bg-amber-950/80 text-primary-fixed-dim border-primary-fixed-dim/40'
                        : 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                    }`}>
                      <span>{score}</span>
                      <span className="text-[10px] opacity-70">/100</span>
                    </div>
                  </div>

                  {/* Summary Snippet */}
                  <p className="font-body-md text-xs sm:text-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                    {item.summary || 'Technical evaluation covering core architecture, algorithmic complexity, and Socratic hints.'}
                  </p>

                  {/* Footer */}
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-on-surface-variant">
                      <span className="material-symbols-outlined text-sm text-primary-fixed-dim">quiz</span>
                      <span>{item.questionsAnswered || 2} Questions Answered</span>
                    </div>

                    <div className="flex items-center gap-1 text-primary-fixed-dim font-medium group-hover:translate-x-1 transition-transform">
                      <span>View Full Report</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
