import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { readJsonBody, requireAdmin, sendJson } from '../_lib/auth.js';
import { getStoredCmsContent, saveStoredCmsContent } from '../_lib/store.js';

function extractCloudinaryUrls(obj: unknown, cloudName: string, out = new Set<string>()): Set<string> {
  if (!obj) return out;
  if (typeof obj === 'string') {
    if (obj.includes(`res.cloudinary.com/${cloudName}/`) && obj.includes('/upload/')) {
      out.add(obj);
    }
    return out;
  }
  if (Array.isArray(obj)) {
    for (const item of obj) extractCloudinaryUrls(item, cloudName, out);
    return out;
  }
  if (typeof obj === 'object') {
    for (const val of Object.values(obj as Record<string, unknown>)) {
      extractCloudinaryUrls(val, cloudName, out);
    }
  }
  return out;
}

function parseCloudinaryAsset(url: string): { resourceType: 'image' | 'video'; publicId: string } | null {
  const m = url.match(/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/(?:[^/]+\/)*(?:v\d+\/)?(reallooks\/[^.?#]+)/);
  if (!m) return null;
  return {
    resourceType: m[1] === 'video' ? 'video' : 'image',
    publicId: m[2],
  };
}

async function deleteUnusedCloudinaryAssets(
  prevContent: Record<string, unknown> | null,
  nextContent: Record<string, unknown>
): Promise<number> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret || !prevContent) return 0;

  const prevUrls = extractCloudinaryUrls(prevContent, cloudName);
  const nextUrls = extractCloudinaryUrls(nextContent, cloudName);

  const removedIds = new Set<string>();
  const toDelete: { resourceType: 'image' | 'video'; publicId: string }[] = [];

  for (const url of prevUrls) {
    if (nextUrls.has(url)) continue;
    const asset = parseCloudinaryAsset(url);
    if (!asset) continue;
    // Skip if another kept URL points to the same public_id
    const stillUsed = Array.from(nextUrls).some((u) => {
      const a = parseCloudinaryAsset(u);
      return a && a.publicId === asset.publicId && a.resourceType === asset.resourceType;
    });
    const dedupeKey = `${asset.resourceType}:${asset.publicId}`;
    if (!stillUsed && !removedIds.has(dedupeKey)) {
      removedIds.add(dedupeKey);
      toDelete.push(asset);
    }
  }

  let deletedCount = 0;
  for (const asset of toDelete) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const toSign = `public_id=${asset.publicId}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(toSign).digest('hex');

      const body = new URLSearchParams({
        public_id: asset.publicId,
        api_key: apiKey,
        timestamp: String(timestamp),
        signature,
      });

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${asset.resourceType}/destroy`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body,
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { result?: string };
        if (data.result === 'ok') deletedCount += 1;
      }
    } catch {
      // Non-fatal: save already succeeded
    }
  }
  return deletedCount;
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method === 'GET') {
    try {
      const content = await getStoredCmsContent();
      res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
      return sendJson(res, 200, { content });
    } catch {
      return sendJson(res, 200, { content: null });
    }
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    try {
      const body = await readJsonBody<{ content?: Record<string, unknown> }>(req);
      if (!body?.content || typeof body.content !== 'object') {
        return sendJson(res, 400, { error: 'Invalid content payload' });
      }
      let prevContent: Record<string, unknown> | null = null;
      try {
        prevContent = await getStoredCmsContent();
      } catch {
        prevContent = null;
      }
      const nextContent = {
        ...body.content,
        updatedAt: new Date().toISOString(),
      };
      await saveStoredCmsContent(nextContent);
      const cleanedAssets = await deleteUnusedCloudinaryAssets(prevContent, nextContent);
      return sendJson(res, 200, { ok: true, content: nextContent, cleanedAssets });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return sendJson(res, 500, { error: `Failed to save CMS content (${msg})` });
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
