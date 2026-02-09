import { useRef, useEffect, useState } from 'react';

interface useSpeechToTextReturn {
  startListening: () => void;
  stopListening: () => void;
  resetSpokenText: () => void;
  spokenText: string[];
}

const useSpeechToText = (): useSpeechToTextReturn => {
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [spokenText, setSpokenText] = useState<string[]>([]);

  const resetSpokenText = () => {
    setSpokenText([]);
  };

  const startListening = async () => {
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
    // worklet.connect(audioContext.destination);

    // Creates a new audio source node object which can be used by the AudioWorklets
    // to process to PCM format
    const source = audioContext.createMediaStreamSource(stream);
    sourceRef.current = source;

    source.connect(worklet);

    const ws = new WebSocket('ws://localhost:3001');
    ws.binaryType = 'arraybuffer'; // important for sending raw PCM
    ws.onopen = () => {
      console.log('WebSocket connected, starting audio stream.');

      ws.send(
        JSON.stringify({
          type: 'config',
          sampleRate: audioContext.sampleRate,
        }),
      );

      // Listen for messages from the worklet (PCM float32 chunks)
      worklet.port.onmessage = (event) => {
        const { speaking, samples } = event.data as {
          speaking: boolean;
          samples: Float32Array;
        };
        if (speaking && socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current?.send(samples.buffer);
        }
      };
    };

    function mergeOverlap(prev: string[], next: string[]): string[] {
      if (!prev.length) return next;
      if (!next.length) return prev;

      const prevWords = prev;
      const nextWords = next;

      const maxOverlap = Math.min(prevWords.length, nextWords.length);

      for (let overlap = maxOverlap; overlap > 0; overlap--) {
        const prevSlice = prevWords.slice(-overlap).join(' ');
        const nextSlice = nextWords.slice(0, overlap).join(' ');

        if (prevSlice === nextSlice) {
          return prevWords
            .slice(0, prevWords.length - overlap)
            .concat(nextWords);
        }
      }

      return [...prev, ...next];
    }

    // Handle messages from server
    ws.onmessage = (event: MessageEvent) => {
      const { type, text } = JSON.parse(event.data);

      if (!text) return;

      setSpokenText((prev: string[]) => {
        const results = mergeOverlap(prev, text.split(' '));

        return results;
      });
    };
    // Handle errors
    ws.onerror = (err) => console.error('socketRef error:', err);
    ws.onclose = () => {
      console.log('WS closed.');
    };

    socketRef.current = ws;
  };

  const stopListening = async () => {
    setSpokenText([]);
    // Tell server audio is finished
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'endOfStream' }));
    }

    // Stop audio
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    // Clean up AudioWorklet
    sourceRef.current?.disconnect();
    workletRef.current?.port.postMessage({ type: 'stop' });
    workletRef.current?.disconnect();

    // Suspend audio context
    if (audioContextRef.current?.state === 'running') {
      await audioContextRef.current.close(); // 🔥 THIS is the key
      audioContextRef.current = null;
    }

    // Close socket if you want
    socketRef.current?.close();
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  return { startListening, stopListening, spokenText, resetSpokenText };
};

export default useSpeechToText;
