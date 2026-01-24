import { useRef, useEffect, useState } from 'react';

type TextResultType = {
  type: 'result' | 'partial';
  text: string;
};

interface useSpeechToTextReturn {
  startListening: () => void;
  stopListening: () => void;
  partialText: TextResultType | null;
  finalText: TextResultType | null;
}

const useSpeechToText = (): useSpeechToTextReturn => {
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [partialText, setPartialText] = useState<TextResultType | null>(null);
  const [finalText, setFinalText] = useState<TextResultType | null>(null);
  console.log('WTF', partialText, finalText);
  const startListening = async () => {
    if (audioContextRef.current?.state === 'running') return;
    if (socketRef.current?.readyState === WebSocket.OPEN) return;

    // Prompt user for permission to use mic - produces an audio stream
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });
    streamRef.current = stream;

    const audioContext = new AudioContext({
      sampleRate: 16000,
    });
    audioContextRef.current = audioContext;

    console.log('SAMPLE RATE', audioContext.sampleRate);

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
        if (speaking) {
          socketRef.current?.send(samples.buffer);
        }
      };
    };
    // Handle messages from server
    ws.onmessage = (event: MessageEvent) => {
      const results = JSON.parse(event.data);
      console.log('Server says:', results);
      if (results.type === 'result') {
        setFinalText({ type: 'result', text: results.text });
      } else {
        setPartialText({ type: 'partial', text: results.text });
      }
    };
    // Handle errors
    ws.onerror = (err) => console.error('socketRef error:', err);
    ws.onclose = () => {
      console.log('WS closed.');
    };

    socketRef.current = ws;
  };

  const stopListening = async () => {
    // Tell server audio is finished
    // if (socketRef.current?.readyState === WebSocket.OPEN) {
    //   socketRef.current.send(JSON.stringify({ type: 'endOfStream' }));
    // }

    // Stop audio
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    // Clean up AudioWorklet
    sourceRef.current?.disconnect();
    workletRef.current?.port.postMessage({ type: 'stop' });
    workletRef.current?.disconnect();

    // Suspend audio context
    if (audioContextRef.current?.state === 'running') {
      await audioContextRef.current.suspend();
    }

    // Close socket if you want
    socketRef.current?.close();
  };

  useEffect(() => {
    return () => {
      stopListening();
      audioContextRef.current?.close();
    };
  }, []);

  return { startListening, stopListening, partialText, finalText };
};

export default useSpeechToText;
