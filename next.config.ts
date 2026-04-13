import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // unsafe-eval is needed by React in development mode only
              isDev
                ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com"
                : "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob:",
              // data: needed for fonts embedded directly in SVG files (e.g. hero.svg)
              "font-src 'self' data:",
              "connect-src 'self' wss: ws: https://va.vercel-scripts.com",
              "media-src 'self'",
              "worker-src 'self'",
            ].join("; "),
          },
        ],
        source: "/(.*)",
      },
    ];
  },
};

export default nextConfig;
