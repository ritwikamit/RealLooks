import type { IncomingMessage, ServerResponse } from 'http';
import { readJsonBody, requireAdmin, sendJson } from '../_lib/auth.js';
import { getStoredBookings, saveStoredBookings } from '../_lib/store.js';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method === 'POST') {
    try {
      const body = await readJsonBody<Record<string, unknown>>(req);
      const id = String(body.id || `RL-${Date.now()}`).slice(0, 32);
      const customerName = String(body.customerName || '').trim().slice(0, 80);
      const phone = String(body.phone || '').replace(/[^\d+]/g, '').slice(0, 15);
      const serviceName = String(body.serviceName || '').trim().slice(0, 120);
      const date = String(body.date || '').trim().slice(0, 20);
      const time = String(body.time || '').trim().slice(0, 20);

      if (!customerName || !phone || !serviceName) {
        return sendJson(res, 400, { error: 'Missing required booking fields' });
      }

      const entry = {
        id,
        serviceName,
        servicePrice: typeof body.servicePrice === 'number' ? body.servicePrice : undefined,
        stylistId: String(body.stylistId || 'any').slice(0, 40),
        stylistName: String(body.stylistName || 'Any available crew member').slice(0, 80),
        date,
        time,
        customerName,
        phone,
        status: 'SENT_WHATSAPP',
        createdAt: new Date().toISOString(),
      };

      const existing = await getStoredBookings();
      await saveStoredBookings([entry, ...existing]);
      return sendJson(res, 201, { ok: true, id });
    } catch {
      return sendJson(res, 400, { error: 'Invalid booking payload' });
    }
  }

  if (req.method === 'GET') {
    if (!requireAdmin(req, res)) return;
    try {
      const bookings = await getStoredBookings();
      return sendJson(res, 200, { bookings });
    } catch {
      return sendJson(res, 500, { error: 'Failed to load bookings' });
    }
  }

  if (req.method === 'PATCH') {
    if (!requireAdmin(req, res)) return;
    try {
      const body = await readJsonBody<{ id?: string; status?: string }>(req);
      const id = String(body.id || '');
      const status = body.status;
      if (!id || (status !== 'SENT_WHATSAPP' && status !== 'CONFIRMED' && status !== 'COMPLETED')) {
        return sendJson(res, 400, { error: 'Invalid status update' });
      }
      const existing = await getStoredBookings();
      const updated = existing.map((b) => (b.id === id ? { ...b, status } : b));
      await saveStoredBookings(updated);
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 500, { error: 'Failed to update booking' });
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
