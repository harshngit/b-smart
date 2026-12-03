import React, { useEffect, useRef, useState } from 'react';

const MAX_DURATION_SECONDS = 300;

const formatDuration = (seconds) => {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  return `${minutes}:${String(safeSeconds % 60).padStart(2, '0')}`;
};

const WAVEFORM_BARS = [8, 11, 16, 12, 18, 10, 20, 14, 9, 17, 12, 15, 19, 11, 13, 18, 10, 16, 12, 20, 13, 9, 15, 18];

const RecorderWaveform = ({ progress = 0, animated = false, compact = false }) => (
  <div className="flex flex-1 items-center gap-[3px]">
    {WAVEFORM_BARS.map((height, index) => {
      const active = index / WAVEFORM_BARS.length <= progress;
      return (
        <div
          key={index}
          className={`w-[3px] rounded-full transition-all duration-200 ${active ? 'bg-white' : 'bg-white/30'} ${animated && active ? 'animate-pulse' : ''}`}
          style={{ height: compact ? Math.max(4, Math.round(height * 0.6)) : height }}
        />
      );
    })}
  </div>
);

export default function VoiceRecorder({ onSend, onCancel, onStateChange, disabled, compact = false }) {
  const [state, setState] = useState('idle');
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [audioBlobUrl, setAudioBlobUrl] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const tickIntervalRef = useRef(null);
  const recordStartTimeRef = useRef(0);
  const audioRef = useRef(null);
  const streamRef = useRef(null);
  const cancelledRef = useRef(false);
  const sendImmediatelyRef = useRef(false);

  const cleanupStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const clearTicker = () => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  };

  useEffect(() => {
    onStateChange?.(state !== 'idle');
  }, [onStateChange, state]);

  useEffect(() => () => {
    clearTicker();
    cleanupStream();
    if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
  }, [audioBlobUrl]);

  const resetRecorder = ({ notifyCancel = false } = {}) => {
    clearTicker();
    cleanupStream();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    cancelledRef.current = false;
    setAudioBlob(null);
    setAudioBlobUrl('');
    setDuration(0);
    setPlaybackTime(0);
    setIsPlaying(false);
    setState('idle');
    if (notifyCancel) onCancel?.();
  };

  const stopRecording = () => {
    clearTicker();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  // Instagram-style: tapping the send (paper-plane) button while still
  // recording skips the preview step entirely — it stops the recorder and
  // sends the clip as soon as the blob is ready.
  const stopAndSend = () => {
    sendImmediatelyRef.current = true;
    stopRecording();
  };

  const cancelRecording = () => {
    cancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    clearTicker();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      resetRecorder({ notifyCancel: true });
    }
  };

  const startRecording = async () => {
    if (disabled) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      cancelledRef.current = false;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        cleanupStream();
        if (cancelledRef.current) {
          resetRecorder({ notifyCancel: true });
          return;
        }

        const finalDuration = Math.max(
          1,
          Math.round((Date.now() - recordStartTimeRef.current) / 1000)
        );
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });

        if (sendImmediatelyRef.current) {
          sendImmediatelyRef.current = false;
          Promise.resolve(onSend(blob, finalDuration)).then(() => resetRecorder());
          return;
        }

        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioBlobUrl(url);
        setDuration(finalDuration);
        setPlaybackTime(0);
        setIsPlaying(false);
        setState('preview');
      };

      recorder.start(250);
      recordStartTimeRef.current = Date.now();
      setDuration(0);
      setPlaybackTime(0);
      setState('recording');

      tickIntervalRef.current = setInterval(() => {
        const elapsedSeconds = Math.floor((Date.now() - recordStartTimeRef.current) / 1000);
        setDuration(elapsedSeconds);
        if (elapsedSeconds >= MAX_DURATION_SECONDS) {
          stopRecording();
        }
      }, 250);
    } catch (error) {
      console.error('Microphone access denied:', error);
      alert('Microphone permission is required to send voice messages.');
    }
  };

  const togglePlayback = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('Audio preview playback failed:', error);
    }
  };

  const handlePreviewSeek = (event) => {
    if (!audioRef.current || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const nextTime = ratio * duration;
    audioRef.current.currentTime = nextTime;
    setPlaybackTime(nextTime);
  };

  const handleSend = async () => {
    if (!audioBlob) return;
    await onSend(audioBlob, duration);
    resetRecorder();
  };

  if (state === 'idle') {
    return (
      <button
        type="button"
        onClick={startRecording}
        disabled={disabled}
        className={`rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white disabled:opacity-40 ${compact ? 'p-1.5' : 'p-2'}`}
        title="Send voice message"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className={compact ? 'h-[18px] w-[18px]' : 'h-6 w-6'} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 10a7 7 0 0 1-14 0M12 19v4M8 23h8" />
        </svg>
      </button>
    );
  }

  if (state === 'recording') {
    // Instagram-style recording bar: light pill, blue accent, a dedicated
    // "stop" button (goes to preview) plus a send button that stops AND
    // sends immediately — no separate preview step needed if you just want
    // to send it.
    return (
      <div className={`flex w-full items-center rounded-full bg-white dark:bg-[#1c1c1c] border border-gray-200 dark:border-white/10 shadow-sm ${compact ? 'gap-1.5 p-1' : 'gap-2 p-1.5'}`}>
        <button
          type="button"
          onClick={cancelRecording}
          className={`flex flex-shrink-0 items-center justify-center rounded-full border-2 border-[#5b5ef4] bg-white dark:bg-transparent text-[#5b5ef4] transition hover:bg-[#5b5ef4]/10 ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
          title="Cancel recording"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          type="button"
          onClick={stopRecording}
          className={`flex flex-shrink-0 items-center justify-center rounded-full border-2 border-[#5b5ef4] bg-white dark:bg-transparent transition hover:bg-[#5b5ef4]/10 ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
          title="Stop recording"
        >
          <div className={`rounded-[3px] bg-[#5b5ef4] ${compact ? 'h-2.5 w-2.5' : 'h-3 w-3'}`} />
        </button>

        <div className={`flex flex-1 items-center justify-end rounded-full bg-[#5b5ef4] ${compact ? 'h-7 px-1.5' : 'h-9 px-2'}`}>
          <span className={`flex-shrink-0 rounded-full bg-white font-mono font-semibold text-[#5b5ef4] ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'}`}>
            {formatDuration(duration)}
          </span>
        </div>

        <button
          type="button"
          onClick={stopAndSend}
          className={`flex flex-shrink-0 items-center justify-center rounded-full bg-[#5b5ef4] text-white shadow-[0_8px_20px_rgba(91,94,244,0.35)] transition hover:bg-[#4c4fe2] ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
          title="Send"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className={`ml-0.5 ${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}`} fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center gap-2">
      {audioBlobUrl ? (
        <audio
          ref={audioRef}
          src={audioBlobUrl}
          onTimeUpdate={() => setPlaybackTime(audioRef.current?.currentTime || 0)}
          onEnded={() => {
            setIsPlaying(false);
            setPlaybackTime(0);
          }}
        />
      ) : null}

      <button
        type="button"
        onClick={cancelRecording}
        className={`flex flex-shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#161616] text-white/70 hover:text-white hover:bg-[#1d1d1d] ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className={compact ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5'} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className={`flex flex-1 items-center bg-[#5b5ef4] shadow-[0_10px_30px_rgba(91,94,244,0.28)] ${compact ? 'gap-2 rounded-2xl px-2 py-1.5' : 'gap-3 rounded-[24px] px-3 py-2.5'}`}>
        <button
          type="button"
          onClick={togglePlayback}
          className={`flex flex-shrink-0 items-center justify-center rounded-full bg-white/18 text-white hover:bg-white/28 ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" className={compact ? 'h-3 w-3' : 'h-4 w-4'} fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className={`ml-0.5 ${compact ? 'h-3 w-3' : 'h-4 w-4'}`} fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>

        <button
          type="button"
          onClick={handlePreviewSeek}
          className="flex min-w-0 flex-1 items-center gap-[3px]"
        >
          <RecorderWaveform
            progress={duration > 0 ? Math.min((isPlaying ? playbackTime : 0) / duration, 1) : 0}
            animated={isPlaying}
            compact={compact}
          />
        </button>

        <span className={`flex-shrink-0 font-mono font-semibold tracking-[0.12em] text-white/92 ${compact ? 'min-w-[30px] text-[10px]' : 'min-w-[38px] text-xs'}`}>
          {formatDuration(isPlaying ? playbackTime : duration)}
        </span>
      </div>

      <button
        type="button"
        onClick={handleSend}
        className={`flex flex-shrink-0 items-center justify-center rounded-full bg-[#5b5ef4] text-white shadow-[0_10px_24px_rgba(91,94,244,0.32)] hover:bg-[#4c4fe2] ${compact ? 'h-7 w-7' : 'h-10 w-10'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className={`ml-0.5 ${compact ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5'}`} fill="currentColor" viewBox="0 0 24 24">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
        </svg>
      </button>
    </div>
  );
}
