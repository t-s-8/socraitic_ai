import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom React hook for recording audio using the native MediaRecorder API.
 * Includes comprehensive error handling for microphone permission denials and hardware issues.
 * 
 * @returns {Object} Audio recorder controls and state:
 * - isRecording: boolean
 * - recordingTime: number (seconds)
 * - audioBlob: Blob | null
 * - audioUrl: string | null
 * - error: string | null
 * - startRecording: () => Promise<void>
 * - stopRecording: () => void
 * - clearAudio: () => void
 */
export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const streamRef = useRef(null);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setRecordingTime(0);
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Audio recording is not supported in this browser. Please use Chrome, Edge, Safari, or Firefox.');
      }

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
      } catch (permissionErr) {
        // Detailed user-friendly mapping for getUserMedia exceptions
        if (
          permissionErr.name === 'NotAllowedError' ||
          permissionErr.name === 'PermissionDeniedError'
        ) {
          throw new Error('Microphone access was denied. Please allow microphone permissions in your browser address bar/settings to record your answer.');
        } else if (
          permissionErr.name === 'NotFoundError' ||
          permissionErr.name === 'DevicesNotFoundError'
        ) {
          throw new Error('No microphone device found on your system. Please connect a microphone and try again.');
        } else if (
          permissionErr.name === 'NotReadableError' ||
          permissionErr.name === 'TrackStartError'
        ) {
          throw new Error('Microphone is currently in use by another application or tab. Please close other apps using the mic and try again.');
        } else if (permissionErr.name === 'SecurityError') {
          throw new Error('Microphone access is blocked due to an insecure context. Please ensure the app is served via HTTPS or localhost.');
        } else if (permissionErr.name === 'OverconstrainedError') {
          throw new Error('The requested microphone constraints cannot be satisfied by your audio device.');
        } else {
          throw new Error(permissionErr.message || 'Unable to access your microphone.');
        }
      }

      // Determine best supported mimeType
      let options = {};
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          options = { mimeType: 'audio/webm;codecs=opus' };
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          options = { mimeType: 'audio/webm' };
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          options = { mimeType: 'audio/mp4' };
        } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
          options = { mimeType: 'audio/ogg;codecs=opus' };
        }
      }

      const recorder = new MediaRecorder(stream, options);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioUrl(url);
        setIsRecording(false);

        // Turn off microphone indicator light by stopping active stream tracks
        stopTracks();
        clearTimer();
      };

      recorder.onerror = (err) => {
        console.error('MediaRecorder error event:', err);
        setError(err.error?.message || 'A recording error occurred while capturing audio.');
        setIsRecording(false);
        stopTracks();
        clearTimer();
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100); // 100ms chunk slices
      setIsRecording(true);

      clearTimer();
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Audio recorder error:', err);
      setError(err.message || 'Failed to start microphone recording.');
      setIsRecording(false);
      stopTracks();
      clearTimer();
    }
  }, [audioUrl, clearTimer, stopTracks]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.error('Error stopping recorder:', err);
      }
    }
    clearTimer();
  }, [clearTimer]);

  const clearAudio = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setError(null);
    stopTracks();
    clearTimer();
  }, [audioUrl, clearTimer, stopTracks]);

  useEffect(() => {
    return () => {
      clearTimer();
      stopTracks();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl, clearTimer, stopTracks]);

  return {
    isRecording,
    recordingTime,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    stopRecording,
    clearAudio
  };
}
