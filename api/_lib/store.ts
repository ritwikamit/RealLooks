import fs from 'fs';
import path from 'path';

const CMS_KEY = 'reallooks:cms:content';
const BOOKINGS_KEY = 'reallooks:bookings:list';
const LOCAL_FILE = path.resolve(process.cwd(), '.cms-local.json');

interface LocalStore {
  content?: unknown;
  bookings?: unknown[];
}

function cleanEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function hasUpstash(): boolean {
  return Boolean(
    cleanEnv(process.env.UPSTASH_REDIS_REST_URL) &&
      cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN)
  );
}

async function upstashCmd<T = unknown>(command: unknown[]): Promise<T | null> {
  const url = cleanEnv(process.env.UPSTASH_REDIS_REST_URL);
  const token = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Upstash error ${res.status}`);
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(`Upstash command error: ${data.error}`);
  return data.result ?? null;
}

function readLocal(): LocalStore {
  try {
    if (!fs.existsSync(LOCAL_FILE)) return {};
    return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8')) as LocalStore;
  } catch {
    return {};
  }
}

function writeLocal(data: LocalStore) {
  if (process.env.VERCEL) return;
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export async function getStoredCmsContent(): Promise<Record<string, unknown> | null> {
  if (hasUpstash()) {
    const raw = await upstashCmd<string>(['GET', CMS_KEY]);
    if (!raw) return null;
    return typeof raw === 'string' ? JSON.parse(raw) : (raw as Record<string, unknown>);
  }
  const local = readLocal();
  return (local.content as Record<string, unknown>) || null;
}

export async function saveStoredCmsContent(content: Record<string, unknown>) {
  if (hasUpstash()) {
    await upstashCmd(['SET', CMS_KEY, JSON.stringify(content)]);
    return;
  }
  const local = readLocal();
  local.content = content;
  writeLocal(local);
}

export async function getStoredBookings(): Promise<Record<string, unknown>[]> {
  if (hasUpstash()) {
    const raw = await upstashCmd<string>(['GET', BOOKINGS_KEY]);
    if (!raw) return [];
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  }
  const local = readLocal();
  return Array.isArray(local.bookings) ? (local.bookings as Record<string, unknown>[]) : [];
}

export async function saveStoredBookings(bookings: Record<string, unknown>[]) {
  const capped = bookings.slice(0, 250);
  if (hasUpstash()) {
    await upstashCmd(['SET', BOOKINGS_KEY, JSON.stringify(capped)]);
    return;
  }
  const local = readLocal();
  local.bookings = capped;
  writeLocal(local);
}

export function getStorageMode(): 'upstash' | 'local' {
  return hasUpstash() ? 'upstash' : 'local';
}
