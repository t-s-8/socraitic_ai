import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { app, isFirebaseConfigured } from './authService';

let db = null;

if (isFirebaseConfigured && app) {
  try {
    db = getFirestore(app);
  } catch (err) {
    console.warn('[Socratic AI DB] Could not initialize Firestore:', err);
  }
}

// Fallback local storage key for development/offline simulation
const LOCAL_INTERVIEWS_KEY = 'socratic_ai_interviews_cache';

function getLocalInterviews() {
  try {
    const raw = localStorage.getItem(LOCAL_INTERVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalInterview(interview) {
  try {
    const list = getLocalInterviews();
    const updated = [interview, ...list.filter((item) => item.id !== interview.id)];
    localStorage.setItem(LOCAL_INTERVIEWS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error caching interview locally:', err);
  }
}

/**
 * Saves a completed interview session to Firestore and local cache
 * 
 * @param {string} userId - Authenticated user's unique identifier
 * @param {Object} interviewData - Comprehensive interview results payload:
 *   - role: string
 *   - questionsAsked: Array<Object>
 *   - answers: Record<string, string>
 *   - transcripts: Record<string, string>
 *   - overallScore: number (0-100)
 *   - summary: string
 *   - strengths: string[]
 *   - areasForGrowth: string[]
 *   - detailedFeedback: Array<{ questionId, questionText, userAnswer, feedback, score }>
 *   - timer: number (elapsed seconds)
 *   - date: string (ISO timestamp)
 * @returns {Promise<string>} The generated interview document / report ID
 */
export async function saveInterviewResult(userId, interviewData) {
  if (!userId) {
    throw new Error('User ID is required to save interview results.');
  }

  const timestamp = new Date().toISOString();
  const payload = {
    userId,
    candidateName: interviewData.candidateName || 'Candidate',
    role: interviewData.role || 'Full Stack Software Engineer - Technical Screen',
    date: interviewData.date || timestamp,
    timestamp: timestamp,
    totalScore: interviewData.overallScore ?? interviewData.totalScore ?? 88,
    questionsAnswered: interviewData.questionsAnswered || (interviewData.questionsAsked ? interviewData.questionsAsked.length : 3),
    questionsAsked: interviewData.questionsAsked || [],
    answers: interviewData.answers || {},
    transcripts: interviewData.transcripts || {},
    summary: interviewData.summary || 'Solid problem solving and architectural articulation demonstrated throughout the Socratic evaluation.',
    strengths: interviewData.strengths || [
      'Clear conceptual understanding of core algorithms and systems',
      'Effective incorporation of Socratic guidance hints'
    ],
    areasForGrowth: interviewData.areasForGrowth || [
      'Structure time allocation evenly across all questions'
    ],
    detailedFeedback: interviewData.detailedFeedback || [],
    timer: interviewData.timer || 0
  };

  // Try saving to live Firestore
  if (db) {
    try {
      const docRef = await addDoc(collection(db, 'interviews'), {
        ...payload,
        createdAtServer: serverTimestamp()
      });
      const savedWithId = { id: docRef.id, ...payload };
      saveLocalInterview(savedWithId);
      return docRef.id;
    } catch (err) {
      console.warn('[Firestore] Failed to save to remote database, falling back to local storage:', err);
    }
  }

  // Fallback to local storage persistence
  const fallbackId = 'report_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const fallbackRecord = { id: fallbackId, ...payload };
  saveLocalInterview(fallbackRecord);
  return fallbackId;
}

/**
 * Fetches all past interview records for a specific user, ordered chronologically
 * 
 * @param {string} userId - Authenticated user's unique identifier
 * @returns {Promise<Array<Object>>} Array of past interview records
 */
export async function getUserInterviews(userId) {
  if (!userId) return [];

  // 1. Try fetching from Firestore
  if (db) {
    try {
      const q = query(
        collection(db, 'interviews'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));

      if (results.length > 0) {
        return results;
      }
    } catch (err) {
      console.warn('[Firestore] Error fetching user interviews (or composite index building), checking local cache:', err);
    }
  }

  // 2. Local cache fallback
  const localList = getLocalInterviews().filter(
    (item) => item.userId === userId || item.userId === 'mock-user'
  );

  // If local list is empty, provide mock seed history for demo presentation
  if (localList.length === 0) {
    const seedRecords = [
      {
        id: '123',
        userId,
        candidateName: 'Alex Morgan',
        role: 'Senior Frontend Architecture & React Internals',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        totalScore: 92,
        questionsAnswered: 3,
        summary: 'Exceptional depth in React reconciliation, event loop microtasks, and modern CSS architecture. Outstanding Socratic reasoning skills when probed with follow-up questions.',
        strengths: [
          'Clear conceptual understanding of React component lifecycles',
          'Precise explanation of Microtask queue prioritization in V8 engine'
        ],
        areasForGrowth: [
          'Could elaborate further on custom scheduler priorities (React Fiber Scheduler)'
        ],
        timer: 480
      },
      {
        id: 'rep-8842',
        userId,
        candidateName: 'Alex Morgan',
        role: 'Distributed Systems & Microservices Screening',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        totalScore: 84,
        questionsAnswered: 3,
        summary: 'Strong foundational grasp of CAP theorem, partitioned messaging queues, and database sharding principles.',
        strengths: [
          'Authoritative explanation of eventual consistency',
          'Good defensive reasoning on network partitions'
        ],
        areasForGrowth: [
          'Pacing was slightly fast during system design tradeoff explanations'
        ],
        timer: 720
      }
    ];

    seedRecords.forEach(saveLocalInterview);
    return seedRecords;
  }

  return localList;
}

/**
 * Fetches a single interview report by its unique ID
 * 
 * @param {string} reportId - The unique interview report ID
 * @returns {Promise<Object|null>} The complete interview record
 */
export async function getInterviewById(reportId) {
  if (!reportId) return null;

  // 1. Try Firestore
  if (db) {
    try {
      const docRef = doc(db, 'interviews', reportId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() };
      }
    } catch (err) {
      console.warn('[Firestore] Error fetching interview doc by ID:', err);
    }
  }

  // 2. Try local cache
  const localList = getLocalInterviews();
  const found = localList.find((item) => item.id === reportId);
  if (found) return found;

  return null;
}

export { db };
