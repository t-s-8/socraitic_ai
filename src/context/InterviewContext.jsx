import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { generateQuestions, analyzeInterview } from '../services/geminiService';
import { saveSessionHistory } from '../services/dbService';

const InterviewContext = createContext(null);

export function InterviewProvider({ children }) {
  const [topic, setTopic] = useState('DSA');
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [transcripts, setTranscripts] = useState({});
  const [revealedHints, setRevealedHints] = useState({});
  const [sessionEvaluations, setSessionEvaluations] = useState([]);
  const [latestEvaluation, setLatestEvaluation] = useState(null);

  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [timer, setTimer] = useState(0);

  // Timer interval
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentQuestion = questions[currentIndex] || null;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] || '' : '';
  const currentTranscript = currentQuestion ? transcripts[currentQuestion.id] || '' : '';
  const revealedHintCount = currentQuestion ? revealedHints[currentQuestion.id] || 0 : 0;

  /**
   * Helper: Generates a structured question object from Gemini AI
   */
  const fetchNewQuestion = useCallback(async (targetTopic, targetDifficulty, existingQuestions) => {
    const prevList = existingQuestions.map((q) => q.text);
    const result = await generateQuestions(targetTopic, targetDifficulty, prevList);

    const newQ = {
      id: `gen-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      text: result.question,
      topic: targetTopic,
      difficulty: targetDifficulty,
      hints: result.expectedTopics.map((item) => `Key concept: ${item}`),
      expectedTopics: result.expectedTopics
    };

    return newQ;
  }, []);

  /**
   * Initializes or loads the first question for a selected topic
   */
  const initializeTopic = useCallback(async (newTopic = 'DSA', newDifficulty = 'medium') => {
    setIsLoadingQuestion(true);
    setError(null);
    setTopic(newTopic);
    setDifficulty(newDifficulty);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setTranscripts({});
    setRevealedHints({});
    setSessionEvaluations([]);
    setLatestEvaluation(null);
    setTimer(0);

    try {
      const firstQ = await fetchNewQuestion(newTopic, newDifficulty, []);
      setQuestions([firstQ]);
      setCurrentIndex(0);
    } catch (err) {
      console.error('Failed to generate initial question from Gemini:', err);
      // Fallback question if offline/network error
      const fallbackQ = {
        id: `fallback-${Date.now()}`,
        text: `Explain the fundamental architecture, key operations, and algorithmic time complexity of core data structures used in ${newTopic}.`,
        topic: newTopic,
        difficulty: newDifficulty,
        hints: [
          'Detail the primary time and space complexity tradeoffs.',
          'Explain practical real-world production use cases.'
        ],
        expectedTopics: ['Time Complexity', 'Space Complexity', 'Production Use Cases']
      };
      setQuestions([fallbackQ]);
      setCurrentIndex(0);
    } finally {
      setIsLoadingQuestion(false);
    }
  }, [fetchNewQuestion]);

  /**
   * Generates and appends a new question to the session, advancing the index
   */
  const generateNextQuestion = useCallback(async () => {
    setIsLoadingQuestion(true);
    setError(null);
    setLatestEvaluation(null);

    try {
      const nextQ = await fetchNewQuestion(topic, difficulty, questions);
      setQuestions((prev) => [...prev, nextQ]);
      setCurrentIndex((prev) => prev + 1);
    } catch (err) {
      console.error('Failed to generate next question:', err);
      setError('Could not generate new question. Please try again.');
    } finally {
      setIsLoadingQuestion(false);
    }
  }, [difficulty, fetchNewQuestion, questions, topic]);

  const handleAnswerChange = useCallback((text) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: text
    }));
  }, [currentQuestion]);

  const appendAnswer = useCallback((textToAppend) => {
    if (!currentQuestion || !textToAppend) return;
    setAnswers((prev) => {
      const existing = prev[currentQuestion.id] || '';
      const updated = existing ? `${existing}\n\n${textToAppend}` : textToAppend;
      return {
        ...prev,
        [currentQuestion.id]: updated
      };
    });
  }, [currentQuestion]);

  const setTranscript = useCallback((questionId, text) => {
    setTranscripts((prev) => ({
      ...prev,
      [questionId]: text
    }));
  }, []);

  const revealNextHint = useCallback(() => {
    if (!currentQuestion) return;
    const currentQuestionId = currentQuestion.id;
    setRevealedHints((prev) => {
      const count = prev[currentQuestionId] || 0;
      if (count < (currentQuestion.hints?.length || 0)) {
        return { ...prev, [currentQuestionId]: count + 1 };
      }
      return prev;
    });
  }, [currentQuestion]);

  /**
   * Evaluates the current answer using Gemini Interactions API and pushes to session state
   */
  const evaluateAnswer = useCallback(async (customTranscript) => {
    if (!currentQuestion) return null;

    setIsEvaluating(true);
    setError(null);

    const activeTranscript =
      customTranscript ||
      currentAnswer ||
      transcripts[currentQuestion.id] ||
      'Candidate provided response.';

    try {
      const evaluationResult = await analyzeInterview(activeTranscript, currentQuestion.text);

      const evalRecord = {
        questionId: currentQuestion.id,
        questionText: currentQuestion.text,
        userAnswer: activeTranscript,
        score: evaluationResult.technicalScore ?? 85,
        technicalScore: evaluationResult.technicalScore ?? 85,
        clarityScore: evaluationResult.clarityScore ?? 80,
        strengths: evaluationResult.strengths || [],
        improvements: evaluationResult.improvements || [],
        exampleAnswer: evaluationResult.exampleAnswer || '',
        feedback: `Technical Score: ${evaluationResult.technicalScore}/100. Clarity: ${evaluationResult.clarityScore}/100.\n\nStrengths:\n${evaluationResult.strengths?.map((s) => `• ${s}`).join('\n')}\n\nImprovements:\n${evaluationResult.improvements?.map((i) => `• ${i}`).join('\n')}\n\nModel Answer:\n${evaluationResult.exampleAnswer}`
      };

      setSessionEvaluations((prev) => {
        const filtered = prev.filter((item) => item.questionId !== currentQuestion.id);
        return [...filtered, evalRecord];
      });

      setLatestEvaluation(evalRecord);
      return evalRecord;
    } catch (err) {
      console.error('Answer evaluation error:', err);
      setError(err.message || 'Failed to evaluate answer.');
      throw err;
    } finally {
      setIsEvaluating(false);
    }
  }, [currentAnswer, currentQuestion, transcripts]);

  /**
   * Concludes the session, aggregates scores, saves to Firestore / dbService, and returns reportId
   */
  const endSession = useCallback(async (userId = 'guest-candidate', candidateName = 'Candidate') => {
    const totalAnswered = sessionEvaluations.length > 0 ? sessionEvaluations.length : 1;
    const avgScore = sessionEvaluations.length > 0
      ? Math.round(sessionEvaluations.reduce((sum, item) => sum + item.score, 0) / totalAnswered)
      : 85;
    const avgClarity = sessionEvaluations.length > 0
      ? Math.round(sessionEvaluations.reduce((sum, item) => sum + (item.clarityScore || 80), 0) / totalAnswered)
      : 80;

    const allStrengths = sessionEvaluations.flatMap((item) => item.strengths || []);
    const allImprovements = sessionEvaluations.flatMap((item) => item.improvements || []);
    const lastModelAnswer = sessionEvaluations[sessionEvaluations.length - 1]?.exampleAnswer || '';

    const sessionPayload = {
      candidateName,
      role: `${topic} Socratic Technical Evaluation`,
      topic,
      questionsAsked: questions,
      answers,
      transcripts,
      overallScore: avgScore,
      totalScore: avgScore,
      clarityScore: avgClarity,
      questionsAnswered: totalAnswered,
      summary: `Completed ${totalAnswered} Socratic question(s) in ${topic}. Aggregate Technical Score: ${avgScore}/100, Clarity: ${avgClarity}/100.`,
      strengths: allStrengths.length > 0 ? allStrengths.slice(0, 4) : ['Clear problem decomposition', 'Good baseline understanding'],
      areasForGrowth: allImprovements.length > 0 ? allImprovements.slice(0, 4) : ['Incorporate more concrete algorithmic proofs and code syntax'],
      improvedAnswerExample: lastModelAnswer,
      detailedFeedback: sessionEvaluations,
      timer,
      date: new Date().toISOString()
    };

    const reportId = await saveSessionHistory(userId, sessionPayload);
    return reportId;
  }, [answers, questions, sessionEvaluations, timer, topic, transcripts]);

  const value = {
    topic,
    difficulty,
    questions,
    currentIndex,
    currentQuestion,
    currentAnswer,
    currentTranscript,
    revealedHintCount,
    sessionEvaluations,
    latestEvaluation,
    isLoadingQuestion,
    isEvaluating,
    error,
    timer,
    totalQuestions: questions.length,
    initializeTopic,
    generateNextQuestion,
    handleAnswerChange,
    appendAnswer,
    setTranscript,
    revealNextHint,
    evaluateAnswer,
    endSession,
    // Aliases
    loadQuestions: initializeTopic,
    resetSession: initializeTopic
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterviewContext() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterviewContext must be used within an InterviewProvider');
  }
  return context;
}
