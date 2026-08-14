import React from 'react';
import { AudioRecorderWidget } from './AudioRecorderWidget';

export function QuestionCard({
  question,
  answer,
  onAnswerChange,
  revealedCount,
  onRevealHint
}) {
  if (!question) return null;

  const hasMoreHints = revealedCount < question.hints.length;

  const handleTranscriptReceived = (text) => {
    onAnswerChange(answer ? `${answer}\n\n[Transcribed Audio]: ${text}` : text);
  };

  return (
    <div className="glass-panel rounded-xl p-6 md:p-8 space-y-6 shadow-2xl">
      {/* Header tags */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-fixed-dim text-sm">topic</span>
          <span className="font-label-sm text-xs font-semibold text-primary-fixed-dim uppercase tracking-wider">
            {question.topic}
          </span>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full font-label-sm text-xs font-semibold uppercase tracking-wider ${
            question.difficulty === 'easy'
              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50'
              : question.difficulty === 'medium'
              ? 'bg-amber-950/80 text-primary-fixed-dim border border-primary-fixed-dim/40'
              : 'bg-rose-950/80 text-rose-300 border border-rose-800/50'
          }`}
        >
          {question.difficulty}
        </span>
      </div>

      {/* Question Text */}
      <div>
        <h2 className="font-headline-lg text-xl md:text-2xl font-semibold text-on-background leading-relaxed">
          {question.text}
        </h2>
      </div>

      {/* Socratic Hints Section */}
      <div className="ai-glass-panel rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-primary-fixed-dim">
            <span className="material-symbols-outlined text-base">lightbulb</span>
            <h3 className="font-headline-md text-xs font-semibold tracking-wider uppercase">
              Socratic Guidance Hints
            </h3>
          </div>
          {hasMoreHints && (
            <button
              onClick={onRevealHint}
              className="inline-flex items-center gap-1.5 font-body-md text-xs font-medium bg-primary/10 hover:bg-primary/20 text-primary-fixed-dim border border-primary-fixed-dim/30 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs">help_outline</span>
              <span>Reveal Hint ({revealedCount}/{question.hints.length})</span>
            </button>
          )}
        </div>

        {revealedCount === 0 ? (
          <p className="font-body-md text-xs text-on-surface-variant italic">
            Need guidance? Click "Reveal Hint" to unlock Socratic prompting.
          </p>
        ) : (
          <ul className="space-y-2 pt-1">
            {question.hints.slice(0, revealedCount).map((hint, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 font-body-md text-sm text-on-background bg-surface-container-low p-3 rounded-lg border border-white/5"
              >
                <span className="material-symbols-outlined text-primary-fixed-dim text-sm shrink-0 mt-0.5">
                  chevron_right
                </span>
                <span>{hint}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Audio Recorder Widget */}
      <AudioRecorderWidget onTranscriptReceived={handleTranscriptReceived} />

      {/* Answer Input */}
      <div className="space-y-2 pt-2">
        <label className="block font-body-md text-sm font-medium text-on-surface">
          Your Response / Technical Solution:
        </label>
        <textarea
          rows={6}
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Type your structured explanation or speak your answer above..."
          className="w-full bg-surface-container-lowest border border-white/10 rounded-xl p-4 text-on-background placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary-fixed-dim focus:border-primary-fixed-dim transition-all font-label-sm text-sm leading-relaxed"
        />
      </div>
    </div>
  );
}
