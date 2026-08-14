import { useState, useEffect, useCallback } from 'react';
import { getQuestions, submitInterview } from '../services/interviewService';

export function useInterview() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealedHints, setRevealedHints] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timer, setTimer] = useState(0);

  // Load questions on mount
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await getQuestions();
        if (isMounted) {
          setQuestions(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load interview questions');
          setIsLoading(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Timer counter
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentQuestion = questions[currentIndex] || null;

  const handleAnswerChange = useCallback((text) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: text
    }));
  }, [currentQuestion]);

  const revealNextHint = useCallback(() => {
    if (!currentQuestion) return;
    const currentQuestionId = currentQuestion.id;
    setRevealedHints((prev) => {
      const count = prev[currentQuestionId] || 0;
      if (count < currentQuestion.hints.length) {
        return { ...prev, [currentQuestionId]: count + 1 };
      }
      return prev;
    });
  }, [currentQuestion]);

  const nextQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, questions.length]);

  const prevQuestion = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const finishSession = useCallback(async () => {
    setIsSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([qId, ans]) => ({
        questionId: qId,
        answer: ans
      }));
      const result = await submitInterview(payload);
      setIsSubmitting(false);
      return result.reportId;
    } catch (err) {
      setIsSubmitting(false);
      throw err;
    }
  }, [answers]);

  return {
    questions,
    currentIndex,
    currentQuestion,
    answers,
    currentAnswer: currentQuestion ? answers[currentQuestion.id] || '' : '',
    revealedHintCount: currentQuestion ? revealedHints[currentQuestion.id] || 0 : 0,
    isLoading,
    isSubmitting,
    error,
    timer,
    handleAnswerChange,
    revealNextHint,
    nextQuestion,
    prevQuestion,
    finishSession,
    totalQuestions: questions.length,
    isLastQuestion: currentIndex === questions.length - 1
  };
}
