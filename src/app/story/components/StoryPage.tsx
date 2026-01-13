'use client';
import { useRef, useEffect } from 'react';

import useTypedWords from '../hooks/useTypedWords';
import StoryWord from './StoryWord';

interface StoryPageProps {
  text: string;
}

const StoryPage = ({ text }: StoryPageProps) => {
  const arrayOfText = text.split(' ');
  const listOfWords = text.replace('.', '').toLowerCase().split(' ');
  const typedWords = useTypedWords().split(' ');
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  const startReading = async () => {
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
    ws.onmessage = (event) => {
      console.log('Server says:', event.data);
    };
    // Handle errors
    ws.onerror = (err) => console.error('socketRef error:', err);
    ws.onclose = () => console.log('WS closed.');

    socketRef.current = ws;
  };

  const stopReading = async () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    socketRef.current = null;

    sourceRef.current?.disconnect();
    workletRef.current?.port.postMessage({ type: 'stop' });
    workletRef.current?.disconnect();

    if (audioContextRef.current?.state === 'running') {
      await audioContextRef.current.suspend();
    }
  };

  useEffect(() => {
    return () => {
      stopReading();
      audioContextRef.current?.close();
    };
  }, []);

  return (
    <div>
      <p className="text-6xl text-zinc-700 leading-none">
        {listOfWords.map((word, index) => {
          return (
            <StoryWord
              word={arrayOfText[index]}
              highlighted={word === typedWords[index]}
              showTrailingSpace={index < arrayOfText.length - 1}
              key={index}
            />
          );
        })}
      </p>
      <button
        type="button"
        className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
        onClick={startReading}
      >
        Start Recording
      </button>
      <button
        className="mt-4 ml-4 bg-red-500 text-white py-2 px-4 rounded"
        onClick={stopReading}
      >
        Stop Recording
      </button>
    </div>
  );
};

export default StoryPage;
