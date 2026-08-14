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

// Fallback local storage key for development/offline persistence
const LOCAL_SESSIONS_KEY = 'socratic_ai_sessions_cache';

function getLocalSessions() {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalSession(session) {
  try {
    const list = getLocalSessions();
    const updated = [session, ...list.filter((item) => item.id !== session.id)];
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error caching session locally:', err);
  }
}

/**
 * Stores a completed learning / interview session in Firestore (and local cache)
 * 
 * @param {string} userId - Authenticated user's unique identifier
 * @param {Object} sessionData - Session metrics, transcript, feedback, and score
 * @returns {Promise<string>} The generated session / report document ID
 */
export async function saveSessionHistory(userId, sessionData) {
  if (!userId) {
    throw new Error('User ID is required to save session history.');
  }

  const timestamp = new Date().toISOString();
  const payload = {
    userId,
    candidateName: sessionData.candidateName || 'Candidate',
    role: sessionData.role || 'Full Stack Software Engineer - Technical Screen',
    topic: sessionData.topic || 'Software Engineering',
    date: sessionData.date || timestamp,
    timestamp: timestamp,
    totalScore: sessionData.overallScore ?? sessionData.totalScore ?? 88,
    overallScore: sessionData.overallScore ?? sessionData.totalScore ?? 88,
    clarityScore: sessionData.clarityScore ?? 80,
    questionsAnswered: sessionData.questionsAnswered || (sessionData.questionsAsked ? sessionData.questionsAsked.length : 1),
    questionsAsked: sessionData.questionsAsked || [],
    answers: sessionData.answers || {},
    transcripts: sessionData.transcripts || {},
    summary: sessionData.summary || 'Socratic evaluation session completed.',
    strengths: sessionData.strengths || [
      'Clear conceptual understanding of core algorithms and systems',
      'Effective incorporation of Socratic guidance hints'
    ],
    areasForGrowth: sessionData.areasForGrowth || sessionData.improvements || [
      'Structure time allocation evenly across all questions'
    ],
    improvedAnswerExample: sessionData.improvedAnswerExample || sessionData.exampleAnswer || '',
    detailedFeedback: sessionData.detailedFeedback || [],
    timer: sessionData.timer || 0
  };

  // 1. Try Firestore
  if (db) {
    try {
      const docRef = await addDoc(collection(db, 'sessions'), {
        ...payload,
        createdAtServer: serverTimestamp()
      });
      const savedWithId = { id: docRef.id, ...payload };
      saveLocalSession(savedWithId);
      return docRef.id;
    } catch (err) {
      console.warn('[Firestore] Failed to save session to remote DB, using local fallback:', err);
    }
  }

  // 2. Local persistence fallback
  const fallbackId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const fallbackRecord = { id: fallbackId, ...payload };
  saveLocalSession(fallbackRecord);
  return fallbackId;
}

/**
 * Fetches past session history records for a specific user
 * 
 * @param {string} userId - Authenticated user's unique identifier
 * @returns {Promise<Array<Object>>} Array of past learning sessions
 */
export async function getUserHistory(userId) {
  if (!userId) return [];

  // 1. Try Firestore
  if (db) {
    try {
      const q = query(
        collection(db, 'sessions'),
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
      console.warn('[Firestore] Query error or index pending for sessions, checking local cache:', err);
    }
  }

  // 2. Local storage fallback
  const localList = getLocalSessions().filter(
    (item) => item.userId === userId || item.userId === 'mock-user' || item.userId === 'guest-candidate'
  );

  // If empty, provide starter history for instant visual feedback
  if (localList.length === 0) {
    const seedRecords = [
      {
        id: '123',
        userId,
        candidateName: 'Alex Morgan',
        role: 'Senior Frontend Architecture & React Internals',
        topic: 'React Internals',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        totalScore: 92,
        overallScore: 92,
        clarityScore: 88,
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
        topic: 'Distributed Systems',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        totalScore: 84,
        overallScore: 84,
        clarityScore: 80,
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

    seedRecords.forEach(saveLocalSession);
    return seedRecords;
  }

  return localList;
}

/**
 * Fetches a single session / report by ID
 * 
 * @param {string} sessionId - The session ID
 * @returns {Promise<Object|null>}
 */
export async function getSessionById(sessionId) {
  if (!sessionId) return null;

  if (db) {
    try {
      const docRef = doc(db, 'sessions', sessionId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() };
      }
    } catch (err) {
      console.warn('[Firestore] Error fetching session by ID:', err);
    }
  }

  const localList = getLocalSessions();
  return localList.find((item) => item.id === sessionId) || null;
}

// Backward compatibility aliases
export const saveInterviewResult = saveSessionHistory;
export const getUserInterviews = getUserHistory;
export const getInterviewById = getSessionById;

export { db };
