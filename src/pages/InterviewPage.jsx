import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../hooks/useInterview';
import { QuestionCard } from '../components/QuestionCard';

export function InterviewPage() {
  const navigate = useNavigate();
  const {
    currentIndex,
    currentQuestion,
    currentAnswer,
    revealedHintCount,
    isLoading,
    isSubmitting,
    error,
    timer,
    handleAnswerChange,
    revealNextHint,
    nextQuestion,
    prevQuestion,
    finishSession,
    totalQuestions,
    isLastQuestion
  } = useInterview();

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = async () => {
    try {
      const reportId = await finishSession();
      navigate(`/report/${reportId}`);
    } catch (err) {
      alert('Error submitting interview: ' + err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
        <p className="font-body-md text-on-surface-variant font-medium">Preparing Socratic Interview Session...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 bg-error-container/40 border border-error/50 rounded-2xl text-center space-y-3">
        <h2 className="font-headline-md text-lg font-bold text-on-error-container">Unable to Start Session</h2>
        <p className="font-body-md text-sm text-on-background">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] w-full mx-auto p-4 md:p-12 space-y-6">
      {/* Page Title Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary-fixed-dim font-label-sm text-xs uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">videocam</span>
          <span>Live Technical Evaluation</span>
        </div>
        <h2 className="font-display-lg text-3xl md:text-4xl font-bold text-on-background">
          Interview Practice Studio
        </h2>
      </div>

      {/* Session Status Bar */}
      <div className="flex items-center justify-between glass-panel rounded-xl px-6 py-4">
        <div className="flex items-center gap-2 text-on-surface-variant text-sm font-medium">
          <span className="material-symbols-outlined text-primary-fixed-dim text-base">timer</span>
          <span>
            Elapsed Time: <strong className="text-on-background font-label-sm">{formatTimer(timer)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Progress:
          </span>
          <span className="font-label-sm text-xs font-bold text-primary-fixed-dim bg-surface-container px-3 py-1 rounded-md border border-white/5">
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>
      </div>

      {/* Main Question Component */}
      <QuestionCard
        question={currentQuestion}
        answer={currentAnswer}
        onAnswerChange={handleAnswerChange}
        revealedCount={revealedHintCount}
        onRevealHint={revealNextHint}
      />

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={prevQuestion}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-body-md font-medium text-sm transition-all border border-white/10 text-on-surface hover:bg-surface-variant/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Previous</span>
        </button>

        {isLastQuestion ? (
          <button
            onClick={handleFinish}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-on-primary rounded-lg font-body-md text-sm font-medium hover:bg-primary-container transition-colors duration-200 amber-glow cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-on-primary border-t-transparent animate-spin" />
                <span>Evaluating Session...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">check_circle</span>
                <span>Submit & View Report</span>
              </>
            )}
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-on-primary rounded-lg font-body-md text-sm font-medium hover:bg-primary-container transition-colors duration-200 amber-glow cursor-pointer"
          >
            <span>Next Question</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        )}
      </div>
    </div>
  );
}
