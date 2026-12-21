import type { IncomingMessage, ServerResponse } from 'http';
import { clearSessionCookie, sendJson } from '../_lib/auth';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  clearSessionCookie(req, res);
  return sendJson(res, 200, { ok: true });
}
