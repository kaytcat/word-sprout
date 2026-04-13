import { SignJWT } from 'jose';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const rateLimitMap = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimitMap) {
    if (timestamps.every((t) => now - t >= WINDOW_MS)) {
      rateLimitMap.delete(ip);
    }
  }
}, 5 * 60_000).unref();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < WINDOW_MS,
  );
  if (timestamps.length >= MAX_REQUESTS) return true;
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function getRequiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error('Missing env var');
  return v;
}

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';

  if (isRateLimited(ip)) {
    return Response.json({ error: 'Too many requests' }, { status: 429 });
  }

  const secret = getRequiredEnv('WS_TICKET_SECRET');
  const issuer = getRequiredEnv('WS_TICKET_ISSUER');
  const audience = getRequiredEnv('WS_TICKET_AUDIENCE');

  // 60s ticket lifetime
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 60;

  const key: Uint8Array = new TextEncoder().encode(secret);

  const ticket: string = await new SignJWT({ scope: 'stt' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(exp)
    .setSubject('anon')
    .sign(key);

  return Response.json({ expiresAt: exp, ticket });
}
