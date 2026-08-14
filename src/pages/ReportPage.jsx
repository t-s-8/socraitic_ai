import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReportById } from '../services/interviewService';

export function ReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadReport() {
      setLoading(true);
      try {
        const data = await getReportById(id);
        if (isMounted) {
          setReport(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadReport();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary-fixed-dim border-t-transparent animate-spin" />
        <p className="text-on-surface-variant font-medium">Generating Feedback Report for ID #{id}...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 glass-panel rounded-xl text-center space-y-4">
        <h2 className="font-headline-md text-xl font-bold text-on-background">Report Not Found</h2>
        <p className="text-sm text-on-surface-variant">Could not retrieve feedback report for ID: {id}</p>
        <Link
          to="/interview"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-medium text-sm rounded-lg hover:bg-primary-container transition-all amber-glow"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Return to Interview</span>
        </Link>
      </div>
    );
  }

  const score = report.totalScore || 84;
  // Calculate SVG stroke offset for radius 45 (circumference = 2 * pi * 45 = 282.7)
  const circumference = 282.7;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="p-4 md:p-12 max-w-[1200px] w-full mx-auto flex flex-col gap-10">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary-fixed-dim font-label-sm text-xs uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <Link className="hover:underline" to="/interview">
            Back to Practice
          </Link>
        </div>
        <h2 className="font-display-lg text-3xl md:text-5xl font-extrabold text-on-background tracking-tight">
          Feedback Report
        </h2>
        <p className="font-body-lg text-base md:text-lg text-on-surface-variant max-w-2xl">
          Analysis for '{report.role || 'Senior Staff Engineer - Technical Screen'}' conducted on{' '}
          {new Date(report.timestamp).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}.
        </p>
      </div>

      {/* Summary Section */}
      <section className="glass-panel rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
        {/* Circular Gauge */}
        <div className="relative w-48 h-48 flex-shrink-0">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle cx="50" cy="50" fill="transparent" r="45" stroke="#161d1d" strokeWidth="8" />
            <circle
              className="progress-ring-circle drop-shadow-[0_0_8px_rgba(255,186,56,0.5)]"
              cx="50"
              cy="50"
              fill="transparent"
              r="45"
              stroke="#ffba38"
              strokeDasharray="282.7"
              strokeDashoffset={strokeDashoffset}
              strokeWidth="8"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display-lg text-4xl md:text-5xl font-bold text-on-background leading-none">
              {score}
            </span>
            <span className="font-label-sm text-xs text-on-surface-variant mt-1">/100</span>
          </div>
        </div>

        <div className="flex flex-col gap-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high border border-white/5 w-fit mx-auto md:mx-0">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim shadow-[0_0_8px_rgba(255,186,56,0.8)]"></span>
            <span className="font-label-sm text-xs text-on-background">Analysis Complete</span>
          </div>
          <h3 className="font-headline-lg text-xl md:text-2xl font-semibold text-on-background">
            Strong Candidate - Ready for final rounds
          </h3>
          <p className="font-body-md text-sm md:text-base text-on-surface-variant max-w-xl leading-relaxed">
            {report.summary ||
              'Exceptional technical depth demonstrated throughout the session. The candidate showed authoritative knowledge of distributed systems, though minor refinement in communication pacing is recommended before executive-level panels.'}
          </p>
        </div>
      </section>

      {/* Analysis Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Technical Accuracy */}
        <details className="group ai-glass-panel rounded-xl overflow-hidden" open>
          <summary className="flex justify-between items-center p-6 cursor-pointer hover:bg-white/[0.02] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-fixed-dim border border-white/5">
                <span className="material-symbols-outlined">code</span>
              </div>
              <div>
                <h4 className="font-headline-md text-lg font-medium text-on-background">Technical Accuracy</h4>
                <div className="font-label-sm text-xs text-primary-fixed-dim mt-1">Score: 92/100</div>
              </div>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-open:rotate-180 transition-transform duration-300">
              expand_more
            </span>
          </summary>
          <div className="px-6 pb-6 pt-0 text-on-surface-variant font-body-md text-sm border-t border-white/5 mt-2 pt-4 space-y-3">
            <p>High marks for system design knowledge and architectural decision-making.</p>
            <ul className="list-disc list-inside space-y-2 ml-1">
              <li>
                <strong className="text-on-background">Strengths:</strong> Flawless explanation of eventual consistency and message queues.
              </li>
              <li>
                <strong className="text-on-background">Areas to refine:</strong> Minor gaps in edge-case handling for distributed database partitioning.
              </li>
            </ul>
          </div>
        </details>

        {/* Card 2: Communication Clarity */}
        <details className="group ai-glass-panel rounded-xl overflow-hidden" open>
          <summary className="flex justify-between items-center p-6 cursor-pointer hover:bg-white/[0.02] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-fixed-dim border border-white/5">
                <span className="material-symbols-outlined">forum</span>
              </div>
              <div>
                <h4 className="font-headline-md text-lg font-medium text-on-background">Communication Clarity</h4>
                <div className="font-label-sm text-xs text-primary-fixed-dim mt-1">Score: 78/100</div>
              </div>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-open:rotate-180 transition-transform duration-300">
              expand_more
            </span>
          </summary>
          <div className="px-6 pb-6 pt-0 text-on-surface-variant font-body-md text-sm border-t border-white/5 mt-2 pt-4">
            <p>
              Clear explanation of complex concepts, but pace was slightly fast during technical deep-dives. Consider adding more deliberate pauses to ensure the interviewer is following the architectural flow.
            </p>
          </div>
        </details>

        {/* Card 3: Tone Analysis */}
        <details className="group ai-glass-panel rounded-xl overflow-hidden" open>
          <summary className="flex justify-between items-center p-6 cursor-pointer hover:bg-white/[0.02] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-fixed-dim border border-white/5">
                <span className="material-symbols-outlined">psychology</span>
              </div>
              <div>
                <h4 className="font-headline-md text-lg font-medium text-on-background">Tone Analysis</h4>
                <div className="font-label-sm text-xs text-primary-fixed-dim mt-1">Executive Presence Detected</div>
              </div>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-open:rotate-180 transition-transform duration-300">
              expand_more
            </span>
          </summary>
          <div className="px-6 pb-6 pt-0 text-on-surface-variant font-body-md text-sm border-t border-white/5 mt-2 pt-4">
            <p>
              Professional, confident, and collaborative. AI notes a high degree of 'executive presence'. You navigated clarifying questions well without sounding defensive.
            </p>
          </div>
        </details>

        {/* Card 4: Action Items */}
        <details className="group glass-panel rounded-xl overflow-hidden border border-primary-fixed-dim/30" open>
          <summary className="flex justify-between items-center p-6 cursor-pointer hover:bg-white/[0.02] transition-colors bg-primary-fixed-dim/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-fixed-dim border border-primary-fixed-dim/50">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                  bolt
                </span>
              </div>
              <div>
                <h4 className="font-headline-md text-lg font-medium text-primary">Action Items</h4>
                <div className="font-label-sm text-xs text-on-surface-variant mt-1">3 focus areas for next round</div>
              </div>
            </div>
            <span className="material-symbols-outlined text-primary-fixed-dim group-open:rotate-180 transition-transform duration-300">
              expand_more
            </span>
          </summary>
          <div className="px-6 pb-6 pt-0 text-on-surface-variant font-body-md text-sm border-t border-white/5 mt-2 pt-4">
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-sm mt-1">check_circle</span>
                <span>Slow down when explaining architecture diagrams.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-sm mt-1">check_circle</span>
                <span>Brush up on CAP theorem nuances for database selection questions.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-sm mt-1">check_circle</span>
                <span>Prepare one more behavioral example highlighting cross-functional conflict resolution.</span>
              </li>
            </ul>
          </div>
        </details>
      </section>

      {/* Itemized Question Feedback */}
      {report.detailedFeedback && report.detailedFeedback.length > 0 && (
        <section className="space-y-4 pt-4">
          <h3 className="font-display-lg text-2xl font-bold text-on-background">Itemized Socratic Questions</h3>
          <div className="space-y-4">
            {report.detailedFeedback.map((item, idx) => (
              <div key={idx} className="glass-panel p-6 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-xs font-semibold text-primary-fixed-dim uppercase tracking-wider">
                    Question #{idx + 1}
                  </span>
                  <span className="font-label-sm text-xs text-on-background bg-surface-container px-3 py-1 rounded-md border border-white/5">
                    Score: {item.score}/100
                  </span>
                </div>
                <p className="font-headline-md text-base font-medium text-on-background">{item.questionText}</p>
                <div className="bg-surface-container-lowest p-4 rounded-lg border border-white/5 font-label-sm text-xs text-on-surface-variant">
                  <span className="text-primary-fixed-dim block mb-1 font-bold">Candidate Answer:</span>
                  {item.userAnswer}
                </div>
                <div className="text-xs text-on-surface-variant bg-surface-variant/40 p-4 rounded-lg border border-white/5">
                  <strong className="text-primary block mb-1">Evaluator Feedback:</strong>
                  {item.feedback}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
