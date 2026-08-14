import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInterviewContext } from '../context/InterviewContext';
import { QuestionCard } from '../components/QuestionCard';
import { analyzeInterview } from '../services/geminiService';
import { saveInterviewResult } from '../services/dbService';

export function InterviewPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    questions,
    currentIndex,
    currentQuestion,
    currentAnswer,
    answers,
    transcripts,
    totalQuestions,
    isLoading: isQuestionsLoading,
    timer,
    nextQuestion,
    prevQuestion,
    isLastQuestion
  } = useInterviewContext();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState('');
  const [analysisError, setAnalysisError] = useState(null);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Triggers Gemini 3.7 Flash analysis via Interactions API, saves result to database,
   * and navigates to the detailed report page.
   */
  const handlePerformAnalysisAndSubmit = async (customTranscript) => {
    if (!currentQuestion) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisStatus('Connecting to Gemini 3.7 Flash Interactions API...');

    try {
      const activeTranscript = customTranscript || currentAnswer || transcripts[currentQuestion.id] || 'Candidate provided response.';

      setAnalysisStatus('Evaluating technical depth, clarity, and Socratic reasoning...');
      
      // Call Gemini Interactions API with gemini-3.7-flash
      const geminiResult = await analyzeInterview(activeTranscript, currentQuestion.text);

      setAnalysisStatus('Saving structured report to database...');

      const userId = currentUser?.uid || 'guest-candidate';
      const candidateName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Candidate';

      const interviewData = {
        candidateName,
        role: `Technical Evaluation - ${currentQuestion.topic || 'Software Engineering'}`,
        questionsAsked: questions.length > 0 ? questions : [currentQuestion],
        answers: {
          ...answers,
          [currentQuestion.id]: activeTranscript
        },
        transcripts: {
          ...transcripts,
          [currentQuestion.id]: activeTranscript
        },
        overallScore: geminiResult.technicalScore ?? 85,
        totalScore: geminiResult.technicalScore ?? 85,
        clarityScore: geminiResult.clarityScore ?? 80,
        questionsAnswered: totalQuestions || 1,
        summary: `Evaluation conducted via Gemini 3.7 Flash. Technical score: ${geminiResult.technicalScore}/100, Clarity: ${geminiResult.clarityScore}/100.`,
        strengths: geminiResult.strengths || [
          'Demonstrated clear understanding of core concepts',
          'Good logical structure and articulation'
        ],
        areasForGrowth: geminiResult.improvements || [
          'Consider providing concrete code syntax examples'
        ],
        improvedAnswerExample: geminiResult.exampleAnswer || '',
        detailedFeedback: [
          {
            questionId: currentQuestion.id,
            questionText: currentQuestion.text,
            userAnswer: activeTranscript,
            feedback: `Technical Score: ${geminiResult.technicalScore}/100. Clarity: ${geminiResult.clarityScore}/100.\n\nStrengths:\n${geminiResult.strengths?.map((s) => `• ${s}`).join('\n')}\n\nImprovements:\n${geminiResult.improvements?.map((i) => `• ${i}`).join('\n')}\n\nModel Example Answer:\n${geminiResult.exampleAnswer}`,
            score: geminiResult.technicalScore ?? 85
          }
        ],
        timer,
        date: new Date().toISOString()
      };

      // Save to Firestore and local database
      const reportId = await saveInterviewResult(userId, interviewData);

      setAnalysisStatus('Redirecting to your feedback report...');
      navigate(`/report/${reportId}`);
    } catch (err) {
      console.error('Gemini evaluation or saving error:', err);
      setAnalysisError(err.message || 'Failed to complete Gemini analysis.');
      setIsAnalyzing(false);
    }
  };

  if (isQuestionsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
        <p className="font-body-md text-on-surface-variant font-medium">Preparing Socratic Interview Session...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] w-full mx-auto p-4 md:p-12 space-y-6 relative">
      {/* Full screen loading overlay while Gemini analyzes */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 space-y-6 text-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-primary-fixed-dim/20 border-t-primary-fixed-dim animate-spin" />
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl absolute inset-0 flex items-center justify-center animate-pulse">
              auto_awesome
            </span>
          </div>

          <div className="space-y-2 max-w-md">
            <h3 className="font-display-lg text-2xl font-bold text-on-background">
              Analyzing with Gemini 3.7 Flash
            </h3>
            <p className="font-body-md text-sm text-primary-fixed-dim font-medium animate-pulse">
              {analysisStatus || 'Processing evaluation...'}
            </p>
          </div>

          <div className="w-64 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div className="h-full bg-primary-fixed-dim rounded-full animate-pulse" />
          </div>
        </div>
      )}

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

      {analysisError && (
        <div className="p-4 bg-error-container/40 border border-error/50 rounded-xl text-xs text-on-error-container flex items-start gap-3">
          <span className="material-symbols-outlined text-base text-error mt-0.5">error</span>
          <div className="space-y-1">
            <p className="font-semibold text-error">Evaluation Error</p>
            <p>{analysisError}</p>
          </div>
        </div>
      )}

      {/* Main Question Component */}
      <QuestionCard onStopAndAnalyze={(transcript) => handlePerformAnalysisAndSubmit(transcript)} />

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={prevQuestion}
          disabled={currentIndex === 0 || isAnalyzing}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-body-md font-medium text-sm transition-all border border-white/10 text-on-surface hover:bg-surface-variant/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Previous Question</span>
        </button>

        <div className="flex items-center gap-3">
          {!isLastQuestion && (
            <button
              type="button"
              onClick={nextQuestion}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-surface-container-high text-on-surface hover:bg-surface-variant rounded-xl font-body-md text-sm font-medium border border-white/10 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          )}

          {/* Analyze & Submit */}
          <button
            type="button"
            onClick={() => handlePerformAnalysisAndSubmit()}
            disabled={isAnalyzing}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-on-primary rounded-xl font-body-md text-sm font-semibold hover:bg-primary-container transition-all duration-200 amber-glow cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-base">auto_awesome</span>
            <span>Analyze with Gemini & View Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}
