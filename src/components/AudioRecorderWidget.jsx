import React, { useState } from 'react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useInterviewContext } from '../context/InterviewContext';
import { transcribeAudio } from '../services/geminiService';

export function AudioRecorderWidget({ onTranscriptReceived, onRecordingComplete, onStopAndAnalyze }) {
  const {
    currentQuestion,
    appendAnswer,
    setTranscript
  } = useInterviewContext();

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

  const [transcribing, setTranscribing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState('');
  const [transcribeError, setTranscribeError] = useState('');

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStopRecording = () => {
    stopRecording();
  };

  const handleTranscribeAndTrigger = async (blobToTranscribe) => {
    const targetBlob = blobToTranscribe || audioBlob;
    if (!targetBlob) return;
    setTranscribing(true);
    setTranscribeError('');
    setTranscriptionResult('');

    try {
      const text = await transcribeAudio(targetBlob);
      setTranscriptionResult(text);

      if (currentQuestion) {
        setTranscript(currentQuestion.id, text);
        appendAnswer(text);
      }

      if (onTranscriptReceived) {
        onTranscriptReceived(text);
      }

      if (onRecordingComplete) {
        onRecordingComplete({ blob: targetBlob, text });
      }

      if (onStopAndAnalyze) {
        onStopAndAnalyze(text);
      }
    } catch (err) {
      console.error('Transcription error:', err);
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
            Audio Voice Answer (Gemini Speech & Analysis)
          </h3>
        </div>

        {isRecording && (
          <div className="flex items-center gap-2 bg-error-container/60 border border-error/50 px-3 py-1 rounded-full animate-pulse">
            <span className="w-2 h-2 rounded-full bg-error" />
            <span className="font-label-sm text-xs text-on-error-container font-mono font-bold">
              REC {formatTime(recordingTime)}
            </span>
          </div>
        )}
      </div>

      {/* Error state display */}
      {error && (
        <div className="p-4 bg-error-container/40 border border-error/50 rounded-xl text-xs text-on-error-container flex items-start gap-2.5">
          <span className="material-symbols-outlined text-base text-error shrink-0 mt-0.5">
            mic_off
          </span>
          <div className="space-y-1">
            <p className="font-semibold text-error">Microphone Issue</p>
            <p className="leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary font-medium text-sm rounded-lg hover:bg-primary-container transition-all cursor-pointer amber-glow active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-base">mic</span>
            <span>{audioBlob ? 'Re-record Answer' : 'Start Voice Recording'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStopRecording}
            className="inline-flex items-center gap-2 px-4 py-2 bg-error text-on-error font-medium text-sm rounded-lg hover:opacity-90 transition-all cursor-pointer active:scale-[0.98]"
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
              className="text-xs text-on-surface-variant hover:text-on-surface p-2 cursor-pointer transition-colors"
            >
              Clear
            </button>
          </>
        )}
      </div>

      {/* Transcribe & Process Section */}
      {audioBlob && !isRecording && (
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-on-surface-variant">
              Audio recorded ({formatTime(recordingTime || 5)}). Ready to convert into text and analyze with Gemini 3.7 Flash.
            </p>
            <button
              type="button"
              onClick={() => handleTranscribeAndTrigger(audioBlob)}
              disabled={transcribing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-secondary-container text-primary-fixed-dim font-medium text-xs rounded-lg hover:bg-surface-variant border border-primary-fixed-dim/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {transcribing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-primary-fixed-dim border-t-transparent rounded-full animate-spin" />
                  <span>Transcribing with Gemini...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  <span>Transcribe & Analyze</span>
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
            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-white/10 space-y-1">
              <span className="font-label-sm text-[10px] uppercase text-primary-fixed-dim tracking-wider font-bold block">
                Transcribed Audio:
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
