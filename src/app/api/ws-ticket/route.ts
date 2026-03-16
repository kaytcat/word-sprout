import { SignJWT } from 'jose';

export const runtime = 'nodejs';

function getRequiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export async function GET() {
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
