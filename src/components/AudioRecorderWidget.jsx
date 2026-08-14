import React, { useState } from 'react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { transcribeAudio } from '../services/geminiService';

export function AudioRecorderWidget({ onTranscriptReceived }) {
  const {
    isRecording,
    recordingTime,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    stopRecording,
    clearAudio
  } = useAudioRecorder();

  const [apiKey, setApiKey] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState('');
  const [transcribeError, setTranscribeError] = useState('');

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;
    setTranscribing(true);
    setTranscribeError('');
    setTranscriptionResult('');

    try {
      const text = await transcribeAudio(audioBlob, apiKey || undefined);
      setTranscriptionResult(text);
      if (onTranscriptReceived) {
        onTranscriptReceived(text);
      }
    } catch (err) {
      console.error('Transcription failed:', err);
      setTranscribeError(err.message || 'Failed to transcribe audio with Gemini API.');
    } finally {
      setTranscribing(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary-fixed-dim">
          <span className="material-symbols-outlined">mic</span>
          <h3 className="font-headline-md text-base font-bold text-on-background">
            Audio Answer Recorder (Gemini Voice-to-Text)
          </h3>
        </div>

        {isRecording && (
          <div className="flex items-center gap-2 bg-error-container/60 border border-error/50 px-3 py-1 rounded-full animate-pulse">
            <span className="w-2 h-2 rounded-full bg-error" />
            <span className="font-label-sm text-xs text-on-error-container font-mono">
              REC {formatTime(recordingTime)}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 bg-error-container/30 border border-error/40 rounded-lg text-xs text-on-error-container">
          {error}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-medium text-sm rounded-lg hover:bg-primary-container transition-all cursor-pointer amber-glow"
          >
            <span className="material-symbols-outlined text-base">mic</span>
            <span>{audioBlob ? 'Re-record Audio' : 'Start Recording'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-4 py-2 bg-error text-on-error font-medium text-sm rounded-lg hover:opacity-90 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">stop</span>
            <span>Stop Recording ({formatTime(recordingTime)})</span>
          </button>
        )}

        {audioUrl && !isRecording && (
          <>
            <audio controls src={audioUrl} className="h-9 max-w-[220px] rounded-lg" />
            <button
              type="button"
              onClick={clearAudio}
              className="text-xs text-on-surface-variant hover:text-on-surface p-2"
            >
              Clear
            </button>
          </>
        )}
      </div>

      {/* Transcribe Section */}
      {audioBlob && !isRecording && (
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter Gemini API Key (optional if VITE_GEMINI_API_KEY is set)"
              className="flex-1 bg-surface-container-lowest border border-white/10 rounded-lg px-3 py-2 text-xs text-on-background placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary-fixed-dim"
            />
            <button
              type="button"
              onClick={handleTranscribe}
              disabled={transcribing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-secondary-container text-primary-fixed-dim font-medium text-xs rounded-lg hover:bg-surface-variant border border-primary-fixed-dim/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {transcribing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-primary-fixed-dim border-t-transparent rounded-full animate-spin" />
                  <span>Transcribing...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  <span>Transcribe with Gemini</span>
                </>
              )}
            </button>
          </div>

          {transcribeError && (
            <div className="p-3 bg-error-container/20 border border-error/40 rounded-lg text-xs text-error">
              {transcribeError}
            </div>
          )}

          {transcriptionResult && (
            <div className="bg-surface-container-lowest p-3 rounded-lg border border-white/10 space-y-1">
              <span className="font-label-sm text-[10px] uppercase text-primary-fixed-dim tracking-wider font-bold block">
                Transcribed Text:
              </span>
              <p className="text-xs text-on-background font-body-md leading-relaxed">
                "{transcriptionResult}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
