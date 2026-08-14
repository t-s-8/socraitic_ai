import { GoogleGenAI, Type } from '@google/genai';

/**
 * JSON Schema definition for Gemini Socratic Evaluation Result
 * Strict JSON schema enforcing:
 * - technicalScore (0-100)
 * - clarityScore (0-100)
 * - strengths (array)
 * - improvements (array)
 * - exampleAnswer (string)
 */
export const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    technicalScore: {
      type: Type.NUMBER,
      description: 'Score from 0 to 100 evaluating technical accuracy, correctness, and conceptual depth'
    },
    clarityScore: {
      type: Type.NUMBER,
      description: 'Score from 0 to 100 evaluating articulation, communication clarity, and structure'
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of specific strengths and correct technical insights demonstrated by the candidate'
    },
    improvements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of actionable suggestions for improvement and key missing concepts or terminology'
    },
    exampleAnswer: {
      type: Type.STRING,
      description: 'An exemplary, comprehensive model answer demonstrating how to answer the question'
    }
  },
  required: [
    'technicalScore',
    'clarityScore',
    'strengths',
    'improvements',
    'exampleAnswer'
  ]
};

/**
 * Helper: Converts an audio Blob to a base64 string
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
 * Gets initialized GoogleGenAI instance loaded strictly from environment variable
 */
function getAIInstance() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Gemini API key missing. Please ensure VITE_GEMINI_API_KEY is configured in your .env file.'
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Transcribes an audio blob into text using Gemini 2.5 Flash
 * 
 * @param {Blob} audioBlob - Recorded audio Blob from MediaRecorder
 * @param {string} [model='gemini-2.5-flash'] - Gemini model
 * @returns {Promise<string>} Word-for-word audio transcript
 */
export async function transcribeAudio(audioBlob, model = 'gemini-2.5-flash') {
  const ai = getAIInstance();
  const base64Audio = await blobToBase64(audioBlob);
  const mimeType = audioBlob.type || 'audio/webm';

  const response = await ai.models.generateContent({
    model,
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
 * Analyzes the user's interview answer transcript against the technical interview question
 * using Gemini API with structured JSON schema enforcement.
 * 
 * @param {string} question - The interview question asked
 * @param {string} transcript - The candidate's spoken or written answer transcript
 * @param {string} [model='gemini-2.5-flash'] - Gemini model
 * @returns {Promise<{technicalScore: number, clarityScore: number, strengths: string[], improvements: string[], exampleAnswer: string}>}
 */
export async function analyzeInterviewAnswer(question, transcript, model = 'gemini-2.5-flash') {
  const ai = getAIInstance();

  const promptText = `You are a Principal Software Engineer and expert technical interviewer conducting a live Socratic evaluation.

Analyze the candidate's answer for the following technical question:

---
TECHNICAL QUESTION:
"${question}"

CANDIDATE ANSWER / TRANSCRIPT:
"${transcript || '(Candidate provided minimal or no answer)'}"
---

Evaluate the candidate rigorously and return a JSON object with:
- "technicalScore": A number from 0 to 100 based on technical accuracy, edge cases, and correctness.
- "clarityScore": A number from 0 to 100 based on structure, conciseness, and articulation.
- "strengths": An array of specific strings highlighting positive points and correct insights.
- "improvements": An array of specific strings highlighting missing concepts, misconceptions, or areas for growth.
- "exampleAnswer": An exemplary, comprehensive answer showcasing how to answer this question at an elite senior level.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: promptText
          }
        ]
      }
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: analysisResponseSchema
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini API did not return analysis text.');
  }

  try {
    return JSON.parse(text);
  } catch (err) {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  }
}

// Backward compatibility alias
export const evaluateAnswer = analyzeInterviewAnswer;
