import { GoogleGenAI, Type } from '@google/genai';

/**
 * JSON Schema definition for evaluation result using @google/genai Type constants
 */
export const evaluationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    technicalScore: {
      type: Type.NUMBER,
      description: 'Score from 0 to 100 evaluating technical accuracy, depth, and correctness'
    },
    clarityScore: {
      type: Type.NUMBER,
      description: 'Score from 0 to 100 evaluating structure, articulation, and clarity'
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of specific strengths demonstrated by the candidate'
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Key technical terms, concepts, or terminology missing from the answer'
    },
    detailedFeedback: {
      type: Type.STRING,
      description: 'Comprehensive constructive feedback evaluating the response'
    },
    improvedAnswerExample: {
      type: Type.STRING,
      description: 'An exemplary, ideal answer showcasing how to improve the response'
    }
  },
  required: [
    'technicalScore',
    'clarityScore',
    'strengths',
    'missingKeywords',
    'detailedFeedback',
    'improvedAnswerExample'
  ]
};

/**
 * Helper: Converts a Blob to a base64 string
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
        reject(new Error('Failed to convert blob to base64 string'));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Gets initialized GoogleGenAI instance
 * @param {string} [apiKey]
 */
function getAIInstance(apiKey) {
  const key = apiKey || (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY : '');
  if (!key) {
    throw new Error(
      'Gemini API key missing. Please provide an API key or define VITE_GEMINI_API_KEY in your environment.'
    );
  }
  return new GoogleGenAI({ apiKey: key });
}

/**
 * Uploads an audio blob to Google Gemini API using @google/genai SDK and returns the transcribed text string.
 *
 * @param {Blob} audioBlob - Audio Blob recorded via MediaRecorder API
 * @param {string} [apiKey] - Optional Gemini API key
 * @param {string} [model='gemini-2.5-flash'] - Gemini model name
 * @returns {Promise<string>} Transcribed text string
 */
export async function transcribeAudio(
  audioBlob,
  apiKey,
  model = 'gemini-2.5-flash'
) {
  const ai = getAIInstance(apiKey);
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
            text: 'Provide an accurate, word-for-word transcript of the spoken speech in this audio file. Output only the transcript text without preamble or markdown formatting.'
          }
        ]
      }
    ]
  });

  const transcript = response.text;
  if (!transcript) {
    throw new Error('Gemini API completed but did not return any transcription text.');
  }

  return transcript.trim();
}

/**
 * Evaluates a CS student's interview answer transcript using @google/genai SDK
 * with JSON schema enforcement enabled.
 *
 * @param {string} question - The technical interview question asked
 * @param {string} transcript - The candidate's spoken or written answer transcript
 * @param {string} [apiKey] - Optional Gemini API key
 * @param {string} [model='gemini-2.5-flash'] - Gemini model name
 * @returns {Promise<{technicalScore: number, clarityScore: number, strengths: string[], missingKeywords: string[], detailedFeedback: string, improvedAnswerExample: string}>}
 */
export async function evaluateAnswer(
  question,
  transcript,
  apiKey,
  model = 'gemini-2.5-flash'
) {
  const ai = getAIInstance(apiKey);

  const promptText = `You are an expert technical interviewer evaluating a CS student's answer.
Question: ${question}
User Answer Transcript: ${transcript}`;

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
      responseSchema: evaluationResponseSchema
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini API completed but did not return evaluation text.');
  }

  try {
    return JSON.parse(text);
  } catch (err) {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  }
}
