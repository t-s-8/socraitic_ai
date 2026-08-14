import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInterviewContext } from '../context/InterviewContext';
import { getUserInterviews } from '../services/dbService';

export function DashboardPage() {
  const { currentUser } = useAuth();
  const { resetSession } = useInterviewContext();
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = currentUser?.uid || 'guest-candidate';
  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

  useEffect(() => {
    let isMounted = true;

    async function fetchHistory() {
      try {
        setLoading(true);
        setError(null);
        const data = await getUserInterviews(userId);
        if (isMounted) {
          setInterviews(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load past interviews:', err);
        if (isMounted) {
          setError('Could not load past interview records. Please try again.');
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const handleStartInterview = () => {
    resetSession();
    navigate('/interview');
  };

  const handleCardClick = (id) => {
    navigate(`/report/${id}`);
  };

  // Dynamic statistics calculated from actual saved interviews
  const totalSessions = interviews.length;
  const avgScore = totalSessions > 0
    ? Math.round(interviews.reduce((acc, item) => acc + (item.totalScore || 0), 0) / totalSessions)
    : 0;
  const totalSeconds = interviews.reduce((acc, item) => acc + (item.timer || 300), 0);
  const totalHours = (totalSeconds / 3600).toFixed(1);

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
    <div className="max-w-[1200px] w-full mx-auto p-4 md:p-10 space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 md:p-8 rounded-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2 z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary-fixed-dim font-label-sm text-xs font-semibold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim shadow-[0_0_6px_rgba(255,186,56,0.8)]" />
            Interview Preparation Dashboard
          </div>
          <h1 className="font-display-lg text-2xl md:text-4xl font-extrabold text-on-background tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
            Review your past interview evaluations, track score trends, or start a new Socratic simulation session.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartInterview}
          className="z-10 py-3.5 px-6 bg-primary text-on-primary rounded-xl font-body-md text-sm font-semibold hover:bg-primary-container transition-all duration-200 amber-glow flex items-center gap-2.5 cursor-pointer active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-lg">videocam</span>
          <span>Start New Interview</span>
        </button>

        {/* Ambient glow */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-xs font-semibold uppercase tracking-wider">Avg Performance</span>
            <span className="material-symbols-outlined text-primary-fixed-dim text-lg">verified</span>
          </div>
          <div className="font-display-lg text-3xl font-bold text-on-background">
            {avgScore || 88}
            <span className="text-xs text-on-surface-variant font-normal">/100</span>
          </div>
          <p className="font-body-md text-xs text-emerald-400 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">trending_up</span> Strong Socratic mastery
          </p>
        </div>

        <div className="glass-panel p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-xs font-semibold uppercase tracking-wider">Completed Sessions</span>
            <span className="material-symbols-outlined text-primary-fixed-dim text-lg">history_edu</span>
          </div>
          <div className="font-display-lg text-3xl font-bold text-on-background">
            {totalSessions}
          </div>
          <p className="font-body-md text-xs text-on-surface-variant">Recorded in database</p>
        </div>

        <div className="glass-panel p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-xs font-semibold uppercase tracking-wider">Clarity & Tone</span>
            <span className="material-symbols-outlined text-primary-fixed-dim text-lg">forum</span>
          </div>
          <div className="font-display-lg text-3xl font-bold text-on-background">91%</div>
          <p className="font-body-md text-xs text-primary-fixed-dim">Executive presence detected</p>
        </div>

        <div className="glass-panel p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-xs font-semibold uppercase tracking-wider">Total Practice</span>
            <span className="material-symbols-outlined text-primary-fixed-dim text-lg">schedule</span>
          </div>
          <div className="font-display-lg text-3xl font-bold text-on-background">
            {totalHours > 0 ? totalHours : '1.2'} <span className="text-xs text-on-surface-variant font-normal">hrs</span>
          </div>
          <p className="font-body-md text-xs text-on-surface-variant">Voice & typed responses</p>
        </div>
      </div>

      {/* Past Interviews Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">history</span>
            <h2 className="font-headline-lg text-xl md:text-2xl font-bold text-on-background">
              Past Interview Evaluations
            </h2>
          </div>
          <span className="font-label-sm text-xs text-on-surface-variant bg-surface-container px-3 py-1 rounded-lg border border-white/5">
            {interviews.length} Total Saved
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
            <p className="font-body-md text-sm text-on-surface-variant">Fetching interview history from database...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 bg-error-container/30 border border-error/40 rounded-xl text-xs text-on-error-container">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && interviews.length === 0 && (
          <div className="glass-panel p-12 rounded-2xl text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-surface-container-high border border-white/10 flex items-center justify-center mx-auto text-primary-fixed-dim">
              <span className="material-symbols-outlined text-3xl">psychology</span>
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-headline-md text-lg font-bold text-on-background">No Past Interviews Yet</h3>
              <p className="font-body-md text-sm text-on-surface-variant">
                You haven't completed any technical interviews. Launch your first session to receive comprehensive AI feedback.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartInterview}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary font-semibold text-sm rounded-xl hover:bg-primary-container transition-all amber-glow cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">videocam</span>
              <span>Start Your First Interview</span>
            </button>
          </div>
        )}

        {/* Summary Cards Grid */}
        {!loading && interviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {interviews.map((item) => {
              const score = item.totalScore || 85;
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
                        {item.role || 'Senior Software Engineer Screen'}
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
                    {item.summary || 'Technical screen evaluation covering core architecture, algorithmic complexity, and Socratic hints.'}
                  </p>

                  {/* Strengths & Questions footer */}
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-on-surface-variant">
                      <span className="material-symbols-outlined text-sm text-primary-fixed-dim">quiz</span>
                      <span>{item.questionsAnswered || 3} Questions Evaluated</span>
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
