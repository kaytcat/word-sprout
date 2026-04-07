import { useRef, useEffect, useState, useCallback } from 'react';

import { MessageEventHandler } from './handlers/messageEventHandler';
import { onopenEventHandler } from './handlers/onopenEventHandler';
import { setupAudioContext } from './setup/setupAudioContext';
import { setupWebSocket } from './setup/setupWebSocket';
import { setupWorklet } from './setup/setupWorklet';

export interface useSpeechToTextReturn {
  analyser: AnalyserNode | null;
  startListening: () => void;
  forceStopListening: () => void;
  resetSpokenText: () => void;
  spokenText: string[];
  isListening: boolean;
}

const useSpeechToText = (): useSpeechToTextReturn => {
  // batching state
  const floatQueueRef = useRef<Float32Array[]>([]);
  const queuedSamplesRef = useRef(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  const [isListening, setIsListening] = useState(true);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [spokenText, setSpokenText] = useState<string[]>([]);

  const resetSpokenText = () => {
    setSpokenText([]);
  };

  const startListening = useCallback(async () => {
    try {
      if (audioContextRef.current?.state === 'running') return;
      if (socketRef.current?.readyState === WebSocket.OPEN) return;

      setIsListening(true);
      setSpokenText([]);

      // Prompt user for permission to use mic - produces an audio stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: false,
        },
      });
      streamRef.current = stream;

      // Setup the audio context
      const { audioContext, source, analyser } = setupAudioContext({
        stream,
      });
      audioContextRef.current = audioContext;
      sourceRef.current = source;
      setAnalyser(analyser);

      // Create the worklet
      const { worklet } = await setupWorklet({
        audioContext,
        source,
      });
      workletRef.current = worklet;

      // Setup WebSocket
      const { socket } = await setupWebSocket();

      // Send Audio on WebSocket open
      socket.onopen = () =>
        onopenEventHandler({
          audioContext,
          floatQueueRef,
          queuedSamplesRef,
          socket,
          worklet,
        });

      // Handle messages from server
      socket.onmessage = (event: MessageEvent) =>
        MessageEventHandler(event, setSpokenText);

      socketRef.current = socket;
    } catch (err) {
      console.error('Microphone access error:', err);
    }
  }, []);

  const stopListening = useCallback(async () => {
    setSpokenText([]);

    // Tell server audio is finished
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'endOfStream' }));
    }

    // clear batching buffers on stop
    floatQueueRef.current = [];
    queuedSamplesRef.current = 0;

    // Stop audio
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    // Clean up AudioWorklet
    sourceRef.current?.disconnect();
    workletRef.current?.port.postMessage({ type: 'stop' });
    workletRef.current?.disconnect();

    // Suspend audio context
    if (audioContextRef.current?.state === 'running') {
      await audioContextRef.current.close();

      audioContextRef.current = null;
    }

    socketRef.current?.close();
  }, []);

  const forceStopListening = async () => {
    await stopListening();
    setIsListening(false);
  };

  useEffect(() => {
    if (!isListening) return;
    const pause = async () => {
      await stopListening();
    };

    const resume = async () => {
      // Only resume if the tab is actually visible
      if (!document.hidden) await startListening();
    };

    const onVisibility = () => {
      if (document.hidden) pause();
      else resume(); // tab became visible again
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', pause);
    window.addEventListener('focus', resume);
    window.addEventListener('pagehide', pause);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', pause);
      window.removeEventListener('focus', resume);
      window.removeEventListener('pagehide', pause);
      stopListening();
    };
  }, [startListening, stopListening, isListening]);

  return {
    analyser,
    forceStopListening,
    isListening,
    resetSpokenText,
    spokenText,
    startListening,
  };
};

export default useSpeechToText;
