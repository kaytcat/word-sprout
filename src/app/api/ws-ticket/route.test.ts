/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { GET } from './route';

const makeRequest = (ip = '127.0.0.1') =>
  new NextRequest('http://localhost/api/ws-ticket', {
    headers: { 'x-forwarded-for': ip },
  });

jest.mock('jose', () => ({
  SignJWT: jest.fn().mockImplementation(() => ({
    setAudience: jest.fn().mockReturnThis(),
    setExpirationTime: jest.fn().mockReturnThis(),
    setIssuedAt: jest.fn().mockReturnThis(),
    setIssuer: jest.fn().mockReturnThis(),
    setProtectedHeader: jest.fn().mockReturnThis(),
    setSubject: jest.fn().mockReturnThis(),
    sign: jest.fn().mockResolvedValue('mock-token'),
  })),
}));

describe('/api/ws-ticket', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      WS_TICKET_AUDIENCE: 'test-audience',
      WS_TICKET_ISSUER: 'test-issuer',
      WS_TICKET_SECRET: 'test-secret-key',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns a JWT token with correct structure', async () => {
    const response = await GET(makeRequest());
    const data: { ticket: string; expiresAt: number } = await response.json();

    expect(data).toHaveProperty('ticket');
    expect(data).toHaveProperty('expiresAt');
    expect(typeof data.ticket).toBe('string');
    expect(typeof data.expiresAt).toBe('number');
  });

  it('sets expiration time to 60 seconds from now', async () => {
    const beforeCall = Math.floor(Date.now() / 1000);
    const response = await GET(makeRequest());
    const data = await response.json();
    const afterCall = Math.floor(Date.now() / 1000);

    const expiresAt = data.expiresAt;

    expect(expiresAt).toBeGreaterThanOrEqual(beforeCall + 60);
    expect(expiresAt).toBeLessThanOrEqual(afterCall + 61);
  });

  it('throws error when WS_TICKET_SECRET is missing', async () => {
    delete process.env.WS_TICKET_SECRET;

    await expect(GET(makeRequest())).rejects.toThrow('Missing env var');
  });

  it('throws error when WS_TICKET_ISSUER is missing', async () => {
    delete process.env.WS_TICKET_ISSUER;

    await expect(GET(makeRequest())).rejects.toThrow('Missing env var');
  });

  it('throws error when WS_TICKET_AUDIENCE is missing', async () => {
    delete process.env.WS_TICKET_AUDIENCE;

    await expect(GET(makeRequest())).rejects.toThrow('Missing env var');
  });

  it('returns response with correct content-type', async () => {
    const response = await GET(makeRequest());

    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it('has correct response status', async () => {
    const response = await GET(makeRequest());

    expect(response.status).toBe(200);
    expect(response.ok).toBe(true);
  });

  it('returns 429 after exceeding rate limit', async () => {
    // Use a distinct IP so this test does not share state with others
    const ip = '10.0.0.1';
    for (let i = 0; i < 10; i++) {
      await GET(makeRequest(ip));
    }
    const response = await GET(makeRequest(ip));

    expect(response.status).toBe(429);
    const data = await response.json();
    expect(data).toHaveProperty('error', 'Too many requests');
  });
});
