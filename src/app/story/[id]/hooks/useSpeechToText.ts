import { useRef, useEffect, useState, useCallback } from 'react';
import { z } from 'zod';

import mergeOverlap from '../utils/mergeOverlaps';

interface useSpeechToTextReturn {
  analyser: AnalyserNode | null;
  startListening: () => void;
  forceStopListening: () => void;
  resetSpokenText: () => void;
  spokenText: string[];
  isListening: boolean;
}

// Validate server messages
const serverMessageSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
});

const useSpeechToText = (): useSpeechToTextReturn => {
  const msgCount = useRef(0);
  const bytesTotal = useRef(0);

  // batching state
  const floatQueueRef = useRef<Float32Array[]>([]);
  const queuedSamplesRef = useRef(0);
  const TARGET_SAMPLES = 640; // 40ms @ 16kHz (good default)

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
    setIsListening(true);

    if (audioContextRef.current?.state === 'running') return;
    if (socketRef.current?.readyState === WebSocket.OPEN) return;

    setSpokenText([]);

    // Prompt user for permission to use mic - produces an audio stream
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        noiseSuppression: false,
        echoCancellation: true,
        autoGainControl: true,
      },
    });
    streamRef.current = stream;

    const audioContext = new AudioContext({
      sampleRate: 16000,
    });
    audioContextRef.current = audioContext;

    // Add the worklet module first
    await audioContext.audioWorklet.addModule('/pcm-processor.js');
    await audioContext.resume(); // Try to remove this..

    // Create the worklet node
    const worklet = new AudioWorkletNode(audioContext, 'pcm-processor');
    workletRef.current = worklet;

    // Creates a new audio source node object which can be used by the AudioWorklets to process to PCM format
    const source = audioContext.createMediaStreamSource(stream);
    sourceRef.current = source;

    // Setup analyser node
    const analyserNode = audioContext.createAnalyser();
    analyserNode.fftSize = 1024;
    analyserNode.smoothingTimeConstant = 0.8;
    source.connect(analyserNode);
    setAnalyser(analyserNode);

    source.connect(worklet);

    const { ticket } = await fetch('/api/ws-ticket').then((r) => r.json());
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
    if (!wsUrl) {
      throw new Error('Missing NEXT_PUBLIC_WS_URL');
    }

    const ws = new WebSocket(`${wsUrl}?ticket=${encodeURIComponent(ticket)}`);
    ws.binaryType = 'arraybuffer'; // important for sending raw PCM

    ws.onopen = () => {
      console.log('WebSocket connected');

      // clear batching buffers when (re)connecting
      floatQueueRef.current = [];
      queuedSamplesRef.current = 0;

      setInterval(() => {
        const count = msgCount.current;
        const total = bytesTotal.current;
        const avgBytes = count ? Math.round(total / count) : 0;

        console.log('msgs/sec:', count, 'avg bytes/msg:', avgBytes);

        msgCount.current = 0;
        bytesTotal.current = 0;
      }, 1000);

      ws.send(
        JSON.stringify({
          type: 'config',
          sampleRate: audioContext.sampleRate,
        }),
      );

      console.log('Config sent starting audio stream.');

      // Listen for messages from the worklet (PCM float32 chunks)
      worklet.port.onmessage = (event) => {
        const { speaking, samples } = event.data as {
          speaking: boolean;
          samples: Float32Array;
        };

        if (!speaking || socketRef.current?.readyState !== WebSocket.OPEN) {
          return;
        }

        // batch 8ms chunks into ~40ms chunks before sending
        floatQueueRef.current.push(samples);
        queuedSamplesRef.current += samples.length;

        while (queuedSamplesRef.current >= TARGET_SAMPLES) {
          const out = new Float32Array(TARGET_SAMPLES);
          let offset = 0;

          while (offset < TARGET_SAMPLES) {
            const head = floatQueueRef.current[0];
            const need = TARGET_SAMPLES - offset;

            if (head.length <= need) {
              out.set(head, offset);
              offset += head.length;
              floatQueueRef.current.shift();
            } else {
              out.set(head.subarray(0, need), offset);
              floatQueueRef.current[0] = head.subarray(need);
              offset += need;
            }
          }

          socketRef.current.send(out.buffer);
          msgCount.current++;
          bytesTotal.current += out.byteLength;
          queuedSamplesRef.current -= TARGET_SAMPLES;
        }
        // ---------------------------------------------------------------
      };
    };

    // Handle messages from server
    ws.onmessage = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data);
        const validated = serverMessageSchema.parse(parsed);

        const text = validated.text;
        if (!text) return;
        setSpokenText((prev: string[]) => {
          const results = mergeOverlap(prev, text.split(' '));
          return results;
        });
      } catch (err) {
        console.error('Invalid message from server:', err);
      }
    };

    // Handle errors
    ws.onerror = (err) => console.error('socketRef error:', err);
    ws.onclose = (err) => {
      console.log('WS closed.', err);
    };

    socketRef.current = ws;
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
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    // Clean up AudioWorklet
    sourceRef.current?.disconnect();
    workletRef.current?.port.postMessage({ type: 'stop' });
    workletRef.current?.disconnect();

    // Suspend audio context
    if (audioContextRef.current?.state === 'running') {
      await audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Close socket if you want
    socketRef.current?.close();
  }, []);

  const forceStopListening = () => {
    setIsListening(false);
    stopListening();
  };

  useEffect(() => {
    if (!isListening) return;
    const pause = () => stopListening();

    const resume = () => {
      // Only resume if the tab is actually visible
      if (!document.hidden) startListening();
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
      stopListening();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', pause);
      window.removeEventListener('focus', resume);
      window.removeEventListener('pagehide', pause);
      pause();
    };
  }, [startListening, stopListening, isListening]);

  return {
    analyser,
    startListening,
    forceStopListening,
    spokenText,
    resetSpokenText,
    isListening,
  };
};

export default useSpeechToText;
