/**
 * Mock Interview & Socratic Service with Firestore persistence bridge
 */
import { getInterviewById as getDbInterviewById } from './dbService';

const MOCK_QUESTIONS = [
  {
    id: 'q1',
    text: 'What is the primary difference between state and props in React, and how does component re-rendering behave when either changes?',
    topic: 'React Core Architecture',
    difficulty: 'medium',
    hints: [
      'Consider who owns and controls the data in each case.',
      'Think about mutability: can a child component modify props received from a parent?',
      'How does React schedule re-renders when `setState` is called vs when parent props change?'
    ]
  },
  {
    id: 'q2',
    text: 'Explain how JavaScript asynchronous event loop handles Microtasks vs Macrotasks with respect to Promises and setImmediate/setTimeout.',
    topic: 'JavaScript Engine',
    difficulty: 'hard',
    hints: [
      'What priority queue does a Promise `.then()` callback enter?',
      'When does the event loop drain the Microtask queue relative to rendering and Macrotasks?',
      'Consider code snippet execution order when mixing `async/await`, `setTimeout(..., 0)`, and `queueMicrotask()`.'
    ]
  },
  {
    id: 'q3',
    text: 'Why would you choose Tailwind CSS CSS variables / V4 `@import "tailwindcss";` approach over traditional inline style objects in component libraries?',
    topic: 'Modern CSS & Design Systems',
    difficulty: 'easy',
    hints: [
      'Think about dynamic theme toggling, media queries, and pseudoclasses like `:hover`.',
      'Consider bundle size, selector performance, and CSS inheritance.',
      'How does Tailwind V4 leverage native CSS variables for dynamic color palettes?'
    ]
  }
];

const MOCK_REPORTS = {
  '123': {
    id: '123',
    candidateName: 'Alex Morgan',
    role: 'Senior Frontend Architecture & React Internals',
    timestamp: new Date().toISOString(),
    totalScore: 92,
    questionsAnswered: 3,
    summary: 'Demonstrated exceptional depth in React internals, event loop mechanics, and modern CSS architecture. Outstanding Socratic reasoning skills when probed with follow-up prompts.',
    strengths: [
      'Clear conceptual understanding of React component lifecycles & reconciliation',
      'Precise explanation of Microtask queue prioritization in V8 engine',
      'Effective usage of Tailwind CSS design tokens'
    ],
    areasForGrowth: [
      'Could elaborate further on custom scheduler priorities (e.g. React Fiber Scheduler API)'
    ],
    detailedFeedback: [
      {
        questionId: 'q1',
        questionText: 'What is the primary difference between state and props in React?',
        userAnswer: 'Props are passed down from parent components as read-only inputs, whereas state is owned and managed internally by the component. Changes to either trigger a re-render cycle.',
        feedback: 'Excellent explanation covering data ownership, immutability, and trigger for reconciliation.',
        score: 95
      },
      {
        questionId: 'q2',
        questionText: 'Explain JavaScript Event Loop: Microtasks vs Macrotasks.',
        userAnswer: 'Promises enqueue Microtasks which are completely drained after the current stack frame, before the event loop picks the next Macrotask (like setTimeout).',
        feedback: 'Accurate and concise explanation of task queue ordering.',
        score: 90
      },
      {
        questionId: 'q3',
        questionText: 'Tailwind CSS V4 vs Inline Styles.',
        userAnswer: 'Tailwind utility classes support full pseudo-element/class states and media queries while compiling to optimized CSS rules with zero JS runtime overhead.',
        feedback: 'Great highlight of build-time optimization vs runtime style calculations.',
        score: 91
      }
    ]
  }
};

/**
 * Fetch all available interview questions
 */
export async function getQuestions() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return MOCK_QUESTIONS;
}

/**
 * Fetch report by ID from DB or fallback mock
 * @param {string} reportId 
 */
export async function getReportById(reportId) {
  // First check database / local store
  try {
    const dbRecord = await getDbInterviewById(reportId);
    if (dbRecord) {
      return dbRecord;
    }
  } catch (err) {
    console.warn('Error reading from db in getReportById:', err);
  }

  // Check mock store
  if (MOCK_REPORTS[reportId]) {
    return MOCK_REPORTS[reportId];
  }

  // Generic fallback report
  return {
    id: reportId,
    candidateName: 'Guest Candidate',
    role: 'Software Developer',
    timestamp: new Date().toISOString(),
    totalScore: 88,
    questionsAnswered: 3,
    summary: `Session report generated for ID #${reportId}. Strong analytical problem solving and Socratic question engagement throughout the session.`,
    strengths: ['Analytical clarity', 'Structured answer composition', 'Rapid iteration'],
    areasForGrowth: ['Provide code snippets in responses when possible'],
    detailedFeedback: MOCK_QUESTIONS.map((q, idx) => ({
      questionId: q.id,
      questionText: q.text,
      userAnswer: 'Candidate provided a structured explanation addressing core constraints.',
      feedback: 'Solid foundational knowledge demonstrated.',
      score: 85 + idx * 4
    }))
  };
}

/**
 * Submit interview responses and generate report ID
 * @param {Array<{questionId: string, answer: string}>} responses 
 */
export async function submitInterview(responses) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const newReportId = 'rep-' + Math.floor(1000 + Math.random() * 9000);
  return {
    reportId: newReportId,
    success: true
  };
}
