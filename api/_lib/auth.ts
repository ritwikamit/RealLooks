import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

const COOKIE_NAME = 'rl_admin_session';
const DEFAULT_SESSION_MINUTES = 30;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

function getSessionTtlSec(): number {
  const mins = Number(process.env.ADMIN_SESSION_MINUTES || DEFAULT_SESSION_MINUTES);
  const clamped = Number.isFinite(mins) ? Math.min(720, Math.max(5, mins)) : DEFAULT_SESSION_MINUTES;
  return Math.round(clamped * 60);
}

const failedAttempts = new Map<string, { count: number; lockUntil: number }>();

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  if (secret.length >= 16) return secret;
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
    return 'local-dev-reallooks-session-secret-change-in-prod';
  }
  return null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export function isRateLimited(ip: string): boolean {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.lockUntil) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailedAttempt(ip: string) {
  const entry = failedAttempts.get(ip);
  const count = (entry?.count || 0) + 1;
  failedAttempts.set(ip, {
    count,
    lockUntil: Date.now() + LOCK_MS,
  });
}

export function clearFailedAttempts(ip: string) {
  failedAttempts.delete(ip);
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUser = (process.env.ADMIN_USERNAME || 'admin').trim();
  const expectedPass = process.env.ADMIN_PASSWORD || '';
  const expectedHash = process.env.ADMIN_PASSWORD_HASH || '';

  if (!safeEqual(username.trim(), expectedUser)) return false;

  if (expectedHash.startsWith('scrypt:')) {
    const [, salt, hex] = expectedHash.split(':');
    if (!salt || !hex) return false;
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return safeEqual(derived, hex);
  }

  if (expectedPass) {
    return safeEqual(password, expectedPass);
  }

  // Localhost dev-only fallback when .env.local hasn't been configured yet
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
    return safeEqual(password, 'reallooks-local-admin');
  }

  return false;
}

export function createSessionToken(username: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + getSessionTtlSec() * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function getSessionInfo(req: IncomingMessage): { username: string; expiresAt: number } | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${COOKIE_NAME}=`));
  if (!match) return null;

  const raw = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return { username: parsed.u, expiresAt: parsed.exp };
  } catch {
    return null;
  }
}

export function verifySessionCookie(req: IncomingMessage): string | null {
  return getSessionInfo(req)?.username ?? null;
}

export function setSessionCookie(req: IncomingMessage, res: ServerResponse, token: string) {
  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${getSessionTtlSec()}`,
  ];
  if (isSecure) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: IncomingMessage, res: ServerResponse) {
  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isSecure) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function requireAdmin(req: IncomingMessage, res: ServerResponse): string | null {
  const user = verifySessionCookie(req);
  if (!user) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return null;
  }
  return user;
}

export async function readJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage & { body?: unknown }
): Promise<T> {
  if (req.body && typeof req.body === 'object') return req.body as T;
  if (typeof req.body === 'string') return (req.body ? JSON.parse(req.body) : {}) as T;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString('utf8');
  return (raw ? JSON.parse(raw) : {}) as T;
}

export function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}
