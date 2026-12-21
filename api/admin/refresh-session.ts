import type { IncomingMessage, ServerResponse } from 'http';
import {
  createSessionToken,
  getSessionInfo,
  requireAdmin,
  sendJson,
  setSessionCookie,
} from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  const username = requireAdmin(req, res);
  if (!username) return;

  const token = createSessionToken(username);
  if (!token) {
    return sendJson(res, 500, { error: 'Server session secret not configured' });
  }

  setSessionCookie(req, res, token);
  const info = getSessionInfo(req);
  // Calculate new expiry to match the freshly signed cookie
  const mins = Number(process.env.ADMIN_SESSION_MINUTES || 30);
  const clamped = Number.isFinite(mins) ? Math.min(720, Math.max(5, mins)) : 30;
  const expiresAt = Date.now() + Math.round(clamped * 60) * 1000;

  return sendJson(res, 200, {
    ok: true,
    username: info?.username || username,
    expiresAt,
  });
}
