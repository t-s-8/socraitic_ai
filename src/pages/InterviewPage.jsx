import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInterviewContext } from '../context/InterviewContext';
import { QuestionCard } from '../components/QuestionCard';

export function InterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { currentUser } = useAuth();

  const selectedTopic = searchParams.get('category') || location.state?.category || 'DSA';

  const {
    topic,
    currentQuestion,
    currentAnswer,
    sessionEvaluations,
    latestEvaluation,
    isLoadingQuestion,
    isEvaluating,
    error: contextError,
    timer,
    initializeTopic,
    generateNextQuestion,
    evaluateAnswer,
    endSession
  } = useInterviewContext();

  const [isEnding, setIsEnding] = useState(false);
  const [localStatus, setLocalStatus] = useState('');
  const [localError, setLocalError] = useState(null);

  // Initialize selected topic and generate first question on mount or topic change
  useEffect(() => {
    if (selectedTopic && selectedTopic !== topic) {
      initializeTopic(selectedTopic, 'medium');
    } else if (!currentQuestion && !isLoadingQuestion) {
      initializeTopic(selectedTopic || 'DSA', 'medium');
    }
  }, [selectedTopic, topic, initializeTopic, currentQuestion, isLoadingQuestion]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Evaluates the current answer using Gemini Interactions API
   */
  const handleEvaluateCurrentAnswer = async (customTranscript) => {
    setLocalError(null);
    setLocalStatus('Evaluating your answer with Gemini 3.7 Flash...');
    try {
      await evaluateAnswer(customTranscript);
      setLocalStatus('');
    } catch (err) {
      setLocalError(err.message || 'Evaluation failed. Please try again.');
      setLocalStatus('');
    }
  };

  /**
   * Generates the next question using Gemini AI
   */
  const handleNextQuestion = async () => {
    setLocalError(null);
    setLocalStatus('Generating new question with Gemini AI...');
    try {
      await generateNextQuestion();
      setLocalStatus('');
    } catch (err) {
      setLocalError(err.message || 'Failed to generate next question.');
      setLocalStatus('');
    }
  };

  /**
   * Ends session, saves to database via saveSessionHistory, and redirects to ReportPage
   */
  const handleEndSession = async () => {
    setIsEnding(true);
    setLocalError(null);
    setLocalStatus('Saving session results and generating final report...');

    try {
      // If user provided an answer for current question but hasn't evaluated it yet, evaluate first
      if (currentAnswer && !latestEvaluation) {
        setLocalStatus('Evaluating final question before finishing...');
        await evaluateAnswer();
      }

      const userId = currentUser?.uid || 'guest-candidate';
      const candidateName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

      const reportId = await endSession(userId, candidateName);

      setLocalStatus('Redirecting to your comprehensive report...');
      navigate(`/report/${reportId}`);
    } catch (err) {
      console.error('Error concluding session:', err);
      setLocalError(err.message || 'Failed to save session history.');
      setIsEnding(false);
      setLocalStatus('');
    }
  };

  const isBusy = isLoadingQuestion || isEvaluating || isEnding;

  return (
    <div className="max-w-[1200px] w-full mx-auto p-4 md:p-10 space-y-6 relative">
      {/* Loading Overlay */}
      {isBusy && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 space-y-6 text-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-primary-fixed-dim/20 border-t-primary-fixed-dim animate-spin" />
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl absolute inset-0 flex items-center justify-center animate-pulse">
              auto_awesome
            </span>
          </div>

          <div className="space-y-2 max-w-md">
            <h3 className="font-display-lg text-2xl font-bold text-on-background">
              {isEnding
                ? 'Finalizing Evaluation Report'
                : isEvaluating
                ? 'Evaluating with Gemini 3.7 Flash'
                : 'Crafting Next Interview Question'}
            </h3>
            <p className="font-body-md text-sm text-primary-fixed-dim font-medium animate-pulse">
              {localStatus || 'Processing with Gemini API...'}
            </p>
          </div>

          <div className="w-64 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div className="h-full bg-primary-fixed-dim rounded-full animate-pulse" />
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary-fixed-dim font-label-sm text-xs uppercase tracking-widest">
            <span className="material-symbols-outlined text-sm">school</span>
            <span>Interactive Socratic Practice Track</span>
          </div>
          <h1 className="font-display-lg text-2xl md:text-4xl font-extrabold text-on-background tracking-tight">
            {topic} Studio
          </h1>
        </div>

        {/* Quick Actions Header */}
        <button
          type="button"
          onClick={handleEndSession}
          disabled={isBusy}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-surface-container-high border border-white/10 hover:border-error/40 text-on-surface hover:text-error rounded-xl font-body-md text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-base">stop_circle</span>
          <span>End Session & View Report</span>
        </button>
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel rounded-xl px-6 py-4">
        <div className="flex items-center gap-2 text-on-surface-variant text-sm font-medium">
          <span className="material-symbols-outlined text-primary-fixed-dim text-base">timer</span>
          <span>
            Session Time: <strong className="text-on-background font-label-sm">{formatTimer(timer)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Questions Completed:
            </span>
            <span className="font-label-sm text-xs font-bold text-primary-fixed-dim bg-surface-container px-3 py-1 rounded-md border border-white/5">
              {sessionEvaluations.length} Evaluated
            </span>
          </div>
        </div>
      </div>

      {/* Error Notices */}
      {(localError || contextError) && (
        <div className="p-4 bg-error-container/40 border border-error/50 rounded-xl text-xs text-on-error-container flex items-start gap-3">
          <span className="material-symbols-outlined text-base text-error mt-0.5">error</span>
          <div className="space-y-1">
            <p className="font-semibold text-error">Notice</p>
            <p>{localError || contextError}</p>
          </div>
        </div>
      )}

      {/* Main Question Card */}
      {currentQuestion ? (
        <QuestionCard onStopAndAnalyze={(transcript) => handleEvaluateCurrentAnswer(transcript)} />
      ) : (
        <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
          <p className="font-body-md text-sm text-on-surface-variant font-medium">
            Generating custom question for {topic}...
          </p>
        </div>
      )}

      {/* Real-time Question Evaluation Card (Appears once evaluated) */}
      {latestEvaluation && (
        <div className="ai-glass-panel p-6 rounded-2xl border border-primary-fixed-dim/30 space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-fixed-dim text-xl">verified</span>
              <h3 className="font-headline-md text-lg font-bold text-on-background">
                Question Feedback & Score
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-primary/20 text-primary-fixed-dim border border-primary-fixed-dim/40 px-3 py-1 rounded-xl text-sm font-bold font-display-lg">
                Score: {latestEvaluation.score}/100
              </span>
              <span className="bg-surface-container text-on-surface-variant px-3 py-1 rounded-xl text-xs font-semibold font-label-sm border border-white/5">
                Clarity: {latestEvaluation.clarityScore}/100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {latestEvaluation.strengths?.length > 0 && (
              <div className="bg-surface-container-low p-4 rounded-xl space-y-2 border border-white/5">
                <span className="font-label-sm text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  Strengths
                </span>
                <ul className="list-disc list-inside space-y-1 text-xs text-on-surface-variant">
                  {latestEvaluation.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {latestEvaluation.improvements?.length > 0 && (
              <div className="bg-surface-container-low p-4 rounded-xl space-y-2 border border-white/5">
                <span className="font-label-sm text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">trending_up</span>
                  Areas for Growth
                </span>
                <ul className="list-disc list-inside space-y-1 text-xs text-on-surface-variant">
                  {latestEvaluation.improvements.map((im, i) => (
                    <li key={i}>{im}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-white/10">
        {/* Evaluate Button */}
        <button
          type="button"
          onClick={() => handleEvaluateCurrentAnswer()}
          disabled={isBusy || !currentQuestion}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-secondary-container text-primary-fixed-dim border border-primary-fixed-dim/30 hover:bg-surface-variant rounded-xl font-body-md text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-base">psychology</span>
          <span>{latestEvaluation ? 'Re-Evaluate Answer' : 'Submit & Evaluate Answer'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {/* Next Question Button */}
          <button
            type="button"
            onClick={handleNextQuestion}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-container-high text-on-surface hover:bg-surface-variant border border-white/10 hover:border-primary-fixed-dim/40 rounded-xl font-body-md text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            <span>Next Question</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>

          {/* End Session Button */}
          <button
            type="button"
            onClick={handleEndSession}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-xl font-body-md text-sm font-semibold hover:bg-primary-container transition-all duration-200 amber-glow cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>End Session</span>
          </button>
        </div>
      </div>
    </div>
  );
}
