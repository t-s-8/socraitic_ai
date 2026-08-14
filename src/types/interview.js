/**
 * @typedef {Object} Question
 * @property {string} id - Unique identifier for the question
 * @property {string} text - The question text
 * @property {string} topic - Category/topic of the question
 * @property {'easy' | 'medium' | 'hard'} difficulty - Difficulty level
 * @property {string[]} hints - Socratic hints to guide thinking
 */

/**
 * @typedef {Object} UserResponse
 * @property {string} questionId - ID of the question answered
 * @property {string} answer - User's typed response
 * @property {number} timeSpentSeconds - Time taken to answer
 * @property {string[]} hintsUsed - Array of hints revealed by user
 */

/**
 * @typedef {Object} ReportData
 * @property {string} id - Unique report ID
 * @property {string} candidateName - Name of the candidate
 * @property {string} timestamp - ISO timestamp of completion
 * @property {number} totalScore - Overall score (0-100)
 * @property {number} questionsAnswered - Count of completed questions
 * @property {string} summary - High-level evaluation summary
 * @property {Array<{questionId: string, questionText: string, userAnswer: string, feedback: string, score: number}>} detailedFeedback - Itemized question breakdown
 */

export {};
