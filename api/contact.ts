import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

interface StoredInquiry {
  reference: string;
  name: string;
  phone: string;
  vehicle: string;
  message: string;
  createdAt: string;
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  statusCode?: number;
  status?: (code: number) => VercelResponseLike;
  json?: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  end?: (chunk?: string) => void;
}

function sendJson(res: VercelResponseLike, code: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(code).json?.(payload);
    return;
  }
  res.statusCode = code;
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  if (typeof res.end === 'function') {
    res.end(JSON.stringify(payload));
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^\d+]/g, '').slice(0, 16);
}

function generateReference(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

function parseJsonBody(rawBody: unknown): Record<string, unknown> {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return rawBody as Record<string, unknown>;
  }
  return {};
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = parseJsonBody(req.body);
    const name = sanitizeText(body.name, 80);
    const phone = normalizePhone(body.phone);
    const vehicle = sanitizeText(body.vehicle, 100);
    const message = sanitizeText(body.message, 800);

    if (name.length < 2) {
      sendJson(res, 400, { error: 'Please enter your name.' });
      return;
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      sendJson(res, 400, { error: 'Please enter a valid 10-digit phone number.' });
      return;
    }

    if (message.length < 6) {
      sendJson(res, 400, { error: 'Please share a brief note about your vehicle or inquiry.' });
      return;
    }

    const inquiriesFile =
      process.env.VERCEL === '1' || process.env.NOW_REGION
        ? path.join(os.tmpdir(), 'gn-arts-jakhal-data', 'inquiries.json')
        : path.resolve(process.cwd(), '.data', 'inquiries.json');

    let existing: StoredInquiry[] = [];
    try {
      const raw = await fs.readFile(inquiriesFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed as StoredInquiry[];
    } catch {
      existing = [];
    }

    const inquiry: StoredInquiry = {
      reference: generateReference('INQ'),
      name,
      phone,
      vehicle,
      message,
      createdAt: new Date().toISOString(),
    };

    existing.push(inquiry);
    try {
      await fs.mkdir(path.dirname(inquiriesFile), { recursive: true });
      const tmpPath = `${inquiriesFile}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(existing, null, 2), 'utf8');
      await fs.rename(tmpPath, inquiriesFile);
    } catch {
      // Non-fatal on ephemeral read-only environments
    }

    sendJson(res, 201, { inquiry });
  } catch {
    sendJson(res, 500, {
      error: 'Unable to submit your inquiry right now. Please call or WhatsApp 9992763828.',
    });
  }
}
