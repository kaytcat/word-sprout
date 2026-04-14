<img src="./public/word-sprout-logo.svg" alt="Sprout Server" width="335" height="auto" />

![CI](https://github.com/kaytcat/word-sprout/actions/workflows/ci.yaml/badge.svg?branch=main)

# Word Sprout

Real-time reading feedback powered by speech recognition

[!Demo](https://github.com/user-attachments/assets/12a36d77-aca0-4762-9967-ba22ab155446)


## Overview

Word Sprout is a real-time reading application that highlights words as children read aloud using speech recognition.

It focuses on early readers (ages 4–7) and combines:
- phonics-based story design
- real-time audio processing
- immediate visual feedback to reinforce learning

**Backend Repository:** [sprout-server](https://github.com/kaytcat/sprout-server) - Vosk-based speech recognition engine

## Key Features

- **Real-time Speech Recognition**: Integrated with [Vosk](https://alphacephei.com/vosk/) speech recognition engine for accurate, offline-capable word matching
- **Word-by-Word Highlighting**: Words highlight in real-time as the child reads, reinforcing word recognition and confidence
- **Animated Illustrations**: Custom SVG animations that play on page load and after successful word completion, keeping children engaged
- **Interactive Page Transitions**: Smooth animations between story pages with audio-visual synchronization
- **Responsive Design**: Optimized for tablets and mobile devices used in educational settings
- **Success Celebrations**: Engaging animations reward readers upon story completion

## Technology Stack

### Core
- Next.js (App Router, SSR)
- React + TypeScript

### Real-time Audio
- Web Audio API + AudioWorklet
- WebSocket + Vosk backend

### Testing
- Jest + React Testing Library

### Design & Animation
- **Svgator** - Professional SVG animation tool for creating story illustrations
- **Tailwind CSS** - Responsive, accessible component styling

## 🧠 Interesting Technical Challenges

### Real-time Speech Recognition Integration
The [`useSpeechToText`](src/app/story/[id]/hooks/useSpeechToText/index.ts) hook handles real-time microphone input, streaming audio to a WebSocket backend while managing lifecycle, permissions, and cleanup:
- Microphone permission management
- Audio context setup with worklet-based processing
- WebSocket communication for speech recognition
- Graceful error handling and resource cleanup
- Visibility listener for automatic pause/resume

### Audio Visualization
The [`useWavePhase`](src/app/story/[id]/hooks/useWavePhase.ts) hook creates responsive waveform animations:
- Real-time audio level detection
- Phase-based wave animation using `requestAnimationFrame`
- Performance optimized with ref-based state management

### Message Handling
The [`MessageEventHandler`](src/app/story/[id]/hooks/useSpeechToText/handlers/messageEventHandler.ts) with Zod validation ensures:
- Type-safe message parsing from backend
- Robust error handling for malformed data
- Efficient word overlap merging

### Component Testing
Comprehensive test coverage including:
- [Story page tests](src/app/story/[id]/page.test.tsx) - Suspense boundary behavior, speech recognition integration
- [useSpeechToText tests](src/app/story/[id]/hooks/useSpeechToText/index.test.ts) - Audio context setup, WebSocket communication
- [Home page tests](src/app/page.test.tsx) - Animation initialization, user interaction

## Architecture Highlights

### State Management
- **Zustand-inspired patterns** - Centralized page state management for story progression
- **Custom Hooks** - Encapsulated logic for speech recognition, audio visualization, and animations

### Real-time Audio Processing

To achieve low-latency word detection without blocking the UI thread:

Microphone → MediaStream → AudioContext → AudioWorkletNode → WebSocket → Backend (Vosk)


### Component Architecture
- **Server Components** - Metadata generation and story data fetching
- **Client Components** - Interactive elements and real-time features
- **Suspense Boundaries** - Progressive loading states for better UX
- **Memoized Components** - Performance optimization for frequently re-rendering elements

## 🚧 Challenges & Learnings

- Handling real-time audio without blocking the UI → solved using AudioWorklet
- Managing WebSocket lifecycle + reconnection edge cases
- Balancing accuracy vs performance in speech recognition
- Preventing excessive re-renders during live audio updates

## Getting Started

### Prerequisites
- Node.js 24.x
- pnpm 10.11.0
- [sprout-server](https://github.com/kaytcat/sprout-server) running on `localhost:3001`

### Installation

```bash
# Clone repository
git clone <repository-url>
cd word-sprout

# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Open browser
open http://localhost:3000
```

### Available Scripts

```bash
# Development
pnpm run dev              # Start dev server with hot reload

# Testing
pnpm run test            # Run all tests
pnpm run test:watch      # Run tests in watch mode
pnpm run test:coverage   # Generate coverage report

# Quality
pnpm run typecheck       # TypeScript type checking
pnpm run lint            # ESLint code linting
pnpm run lint:fix        # Auto-fix linting issues

# Production
pnpm run build           # Create optimized build
pnpm run start           # Start production server
```

## Performance Optimizations

- **Server-side rendering** for metadata and initial data
- **Memoized components** to prevent unnecessary re-renders
- **AudioWorklet** for non-blocking audio processing
- **Image optimization** with Next.js Image component
- **Suspense boundaries** for progressive loading


## License

This project is shared for educational and portfolio purposes only.  
All rights reserved © 2026 Kaitlin R.

## Contact

If you're interested in the architecture or want to chat about real-time frontend systems, feel free to reach out.

---

**Note**: This project showcases full-stack development capabilities including real-time audio processing, state management, testing, and responsive UI design. The integration with the Vosk speech recognition engine demonstrates ability to work with complex APIs and real-time data streams.
