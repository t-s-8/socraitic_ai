import { GoogleGenAI } from '@google/genai';

/**
 * Initialize GoogleGenAI instance loaded strictly from import.meta.env.VITE_GEMINI_API_KEY
 */
function getAIInstance() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Gemini API key missing. Please define VITE_GEMINI_API_KEY in your .env file.'
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Helper: Converts an audio Blob to a base64 string for speech processing
 * @param {Blob} blob 
 * @returns {Promise<string>}
 */
export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      } else {
        reject(new Error('Failed to convert audio blob to base64 string'));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Transcribes an audio blob into text using Gemini
 * 
 * @param {Blob} audioBlob - Audio Blob recorded via MediaRecorder
 * @returns {Promise<string>} Word-for-word audio transcript
 */
export async function transcribeAudio(audioBlob) {
  const ai = getAIInstance();
  const base64Audio = await blobToBase64(audioBlob);
  const mimeType = audioBlob.type || 'audio/webm';

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Audio
            }
          },
          {
            text: 'Transcribe the spoken speech in this audio recording accurately. Return only the transcript text without preamble, quotes, or markdown.'
          }
        ]
      }
    ]
  });

  const transcript = response.text;
  if (!transcript) {
    throw new Error('Gemini API completed but returned empty audio transcription.');
  }

  return transcript.trim();
}

/**
 * Generates an unlimited, unique, and challenging technical interview question for a given learning path/topic
 * using the Google GenAI Interactions API (ai.interactions.create) with gemini-3.7-flash.
 * 
 * @param {string} topic - Learning path/topic (e.g. 'Web Development', 'AI & ML', 'DSA', 'Data Science', 'C', 'C++', 'Java', 'Python')
 * @param {string} [difficulty='medium'] - Difficulty level ('easy', 'medium', 'hard')
 * @param {string[]} [previousQuestions=[]] - Array of previously generated question strings to prevent duplicates
 * @returns {Promise<{question: string, expectedTopics: string[]}>} Strict JSON containing question and expectedTopics
 */
export async function generateQuestions(topic, difficulty = 'medium', previousQuestions = []) {
  const ai = getAIInstance();

  const previousListFormatted =
    Array.isArray(previousQuestions) && previousQuestions.length > 0
      ? previousQuestions.map((q, idx) => `${idx + 1}. "${q}"`).join('\n')
      : '(None - this is the first question in this session)';

  const prompt = `You are a Principal Software Engineer and expert technical interviewer specializing in ${topic}.

Generate a unique, thought-provoking, and challenging ${difficulty}-level interview question on the topic of "${topic}".

STRICT CONSTRAINTS:
1. The question must be completely novel, highly practical, and NOT present in or similar to the following previously asked questions:
${previousListFormatted}
2. The question must test deep conceptual understanding, architectural tradeoffs, edge cases, or algorithmic intuition.
3. You must provide a list of key technical topics, keywords, and concepts that a senior candidate is expected to mention in their answer.

You MUST respond strictly with a valid JSON object matching this exact schema:
{
  "question": "<A clear, rigorous, and challenging technical interview question>",
  "expectedTopics": ["<key concept 1>", "<key concept 2>", "<key concept 3>", "<key concept 4>"]
}

Output ONLY the raw JSON object, without any markdown formatting, markdown code fences, preambles, or commentary.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-3.7-flash',
    input: prompt
  });

  const outputText = interaction.output_text;
  if (!outputText) {
    throw new Error('Gemini Interactions API returned an empty question response.');
  }

  try {
    const cleanedText = outputText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    if (!parsed.question || !Array.isArray(parsed.expectedTopics)) {
      throw new Error('Invalid JSON structure returned from Gemini.');
    }

    return {
      question: parsed.question,
      expectedTopics: parsed.expectedTopics
    };
  } catch (err) {
    console.error('Failed to parse generateQuestions output as JSON:', outputText, err);
    throw new Error('Failed to parse generated question from Gemini: ' + err.message);
  }
}

/**
 * Analyzes the user's interview answer transcript against the technical interview question
 * using the Gemini Interactions API (ai.interactions.create) with the gemini-3.7-flash model.
 * 
 * Strict JSON schema output:
 * - technicalScore (0-100)
 * - clarityScore (0-100)
 * - strengths (array of strings)
 * - improvements (array of strings)
 * - exampleAnswer (string)
 * 
 * @param {string} transcript - The candidate's spoken or written answer transcript
 * @param {string} question - The technical interview question asked
 * @returns {Promise<{technicalScore: number, clarityScore: number, strengths: string[], improvements: string[], exampleAnswer: string}>} Parsed evaluation object
 */
export async function analyzeInterview(transcript, question) {
  const ai = getAIInstance();

  const prompt = `You are a Principal Software Engineer and expert technical interviewer conducting a live Socratic evaluation.

Evaluate the candidate's interview response transcript against the question provided below.

---
TECHNICAL QUESTION:
"${question}"

CANDIDATE TRANSCRIPT:
"${transcript || '(Candidate provided minimal or no answer)'}"
---

You MUST respond strictly with a valid JSON object matching this exact schema:
{
  "technicalScore": <number between 0 and 100 evaluating technical accuracy, correctness, and algorithmic depth>,
  "clarityScore": <number between 0 and 100 evaluating articulation, communication structure, and conciseness>,
  "strengths": [<array of specific strings highlighting positive points and correct technical insights>],
  "improvements": [<array of specific strings highlighting missing keywords, edge cases, or areas for growth>],
  "exampleAnswer": "<a comprehensive, exemplary model answer demonstrating how to answer this question at an elite senior level>"
}

Output ONLY the raw JSON object, without any markdown formatting, markdown code fences, preambles, or commentary.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-3.7-flash',
    input: prompt
  });

  const outputText = interaction.output_text;
  if (!outputText) {
    throw new Error('Gemini Interactions API returned an empty response.');
  }

  try {
    const cleanedText = outputText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);
    return parsed;
  } catch (err) {
    console.error('Failed to parse interaction.output_text JSON:', outputText, err);
    throw new Error('Failed to parse Gemini evaluation output as JSON: ' + err.message);
  }
}

// Aliases for compatibility
export const analyzeInterviewAnswer = (q, t) => analyzeInterview(t, q);
export const evaluateAnswer = (q, t) => analyzeInterview(t, q);
