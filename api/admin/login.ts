import type { IncomingMessage, ServerResponse } from 'http';
import {
  clearFailedAttempts,
  createSessionToken,
  getClientIp,
  isRateLimited,
  readJsonBody,
  recordFailedAttempt,
  sendJson,
  setSessionCookie,
  verifyCredentials,
} from '../_lib/auth.js';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { error: 'Too many failed attempts. Try again in 15 minutes.' });
  }

  try {
    const body = await readJsonBody<{ username?: string; password?: string }>(req);
    const username = String(body?.username || '');
    const password = String(body?.password || '');

    if (!verifyCredentials(username, password)) {
      recordFailedAttempt(ip);
      return sendJson(res, 401, { error: 'Invalid username or password' });
    }

    const token = createSessionToken(username.trim());
    if (!token) {
      return sendJson(res, 500, { error: 'Server session secret not configured' });
    }

    clearFailedAttempts(ip);
    setSessionCookie(req, res, token);
    return sendJson(res, 200, { authenticated: true, username: username.trim() });
  } catch {
    return sendJson(res, 400, { error: 'Invalid request' });
  }
}
