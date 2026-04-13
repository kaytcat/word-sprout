import type { NextConfig } from 'next';

const securityHeaders = [
  // Prevent the page from being embedded in an iframe (clickjacking protection)
  { key: 'X-Frame-Options', value: 'DENY' },
  // Stop browsers from guessing file types (MIME sniffing protection)
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Only send the origin (not the full URL) in the Referer header on cross-origin requests
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Allow microphone (required for speech-to-text); block camera and geolocation
  { key: 'Permissions-Policy', value: 'microphone=(self), camera=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      // Default: only load resources from same origin
      "default-src 'self'",
      // Next.js requires unsafe-inline for its hydration scripts; Vercel Analytics is external
      "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
      // Tailwind and CSS-in-JS use inline styles
      "style-src 'self' 'unsafe-inline'",
      // Local images and SVGs; data: for inline SVGs; blob: for generated URLs
      "img-src 'self' data: blob:",
      // Fonts are self-hosted (Next.js downloads Google Fonts at build time);
      // data: needed for fonts embedded directly in SVG files (e.g. hero.svg)
      "font-src 'self' data:",
      // Same-origin API calls, WebSocket connections, and Vercel Analytics beacons
      "connect-src 'self' wss: ws: https://va.vercel-scripts.com",
      // Audio from same origin
      "media-src 'self'",
      // AudioWorklet processor loaded from /pcm-processor.js (same origin)
      "worker-src 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ headers: securityHeaders, source: '/(.*)', }];
  },
};

export default nextConfig;
