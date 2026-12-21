import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { requireAdmin, sendJson } from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  if (!requireAdmin(req, res)) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return sendJson(res, 200, { configured: false });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'reallooks';
  const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');

  return sendJson(res, 200, {
    configured: true,
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  });
}
