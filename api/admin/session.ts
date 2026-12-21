import type { IncomingMessage, ServerResponse } from 'http';
import { getSessionInfo, sendJson } from '../_lib/auth.js';
import { getStorageMode } from '../_lib/store.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  const session = getSessionInfo(req);
  if (!session) {
    return sendJson(res, 200, { authenticated: false });
  }
  return sendJson(res, 200, {
    authenticated: true,
    username: session.username,
    expiresAt: session.expiresAt,
    storage: getStorageMode(),
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
  });
}
