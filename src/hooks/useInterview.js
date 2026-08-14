import { useInterviewContext } from '../context/InterviewContext';

/**
 * Hook to access global interview state and actions.
 * Consumes the InterviewContext provider to avoid prop drilling.
 */
export function useInterview() {
  return useInterviewContext();
}
