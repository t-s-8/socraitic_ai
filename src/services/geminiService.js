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

// Backward compatibility aliases
export const analyzeInterviewAnswer = (q, t) => analyzeInterview(t, q);
export const evaluateAnswer = (q, t) => analyzeInterview(t, q);
