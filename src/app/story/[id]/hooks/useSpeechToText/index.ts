import { useRef, useEffect, useState, useCallback } from 'react';

import { useVisibilityListener } from '../useVisibilityListener';
import { cleanupAudioResources } from './cleanup/cleanupAudioResources';
import { cleanupSocket } from './cleanup/cleanupSocket';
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
  // batching state refs
  const floatQueueRef = useRef<Float32Array[]>([]);
  const queuedSamplesRef = useRef(0);

  // media stream refs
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
    if (
      audioContextRef.current?.state === 'running' ||
      socketRef.current?.readyState === WebSocket.OPEN
    ) {
      return;
    }

    try {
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
    floatQueueRef.current = [];
    queuedSamplesRef.current = 0;
    cleanupSocket(socketRef);
    await cleanupAudioResources(
      audioContextRef,
      sourceRef,
      workletRef,
      streamRef,
    );
  }, []);

  useVisibilityListener({
    isActive: isListening,
    onPause: stopListening,
    onResume: startListening,
  });

  const forceStopListening = async () => {
    await stopListening();
    setIsListening(false);
  };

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
