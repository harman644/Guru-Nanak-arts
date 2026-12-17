import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

interface StoredBooking {
  reference: string;
}

interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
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

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const rawRef = Array.isArray(req.query?.reference)
      ? req.query?.reference[0]
      : req.query?.reference;
    const reference = typeof rawRef === 'string' ? rawRef.trim().slice(0, 20).toUpperCase() : '';
    const filePath =
      process.env.VERCEL === '1' || process.env.NOW_REGION
        ? path.join(os.tmpdir(), 'gn-arts-jakhal-data', 'bookings.json')
        : path.resolve(process.cwd(), '.data', 'bookings.json');

    let bookings: StoredBooking[] = [];
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) bookings = parsed as StoredBooking[];
    } catch {
      bookings = [];
    }

    const found = bookings.find((b) => b.reference === reference);
    if (!found) {
      sendJson(res, 404, { error: 'Booking reference not found.' });
      return;
    }
    sendJson(res, 200, { booking: found });
  } catch {
    sendJson(res, 500, { error: 'Unable to look up booking.' });
  }
}
