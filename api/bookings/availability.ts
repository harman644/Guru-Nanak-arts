interface StudioSlotConfig {
  id: string;
  slot: string;
  label: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
}

interface StoredBooking {
  preferredDate?: string;
  timeSlot?: string;
  slotId?: string;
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

const STUDIO_TIMEZONE = 'Asia/Kolkata';

const STUDIO_TIME_SLOTS: readonly StudioSlotConfig[] = [
  { id: 'slot-0900', slot: '09:00 AM', label: '09:00 AM', startTime: '09:00 AM', endTime: '10:00 AM', startMinutes: 9 * 60 },
  { id: 'slot-1000', slot: '10:00 AM', label: '10:00 AM', startTime: '10:00 AM', endTime: '11:00 AM', startMinutes: 10 * 60 },
  { id: 'slot-1100', slot: '11:00 AM', label: '11:00 AM', startTime: '11:00 AM', endTime: '12:00 PM', startMinutes: 11 * 60 },
  { id: 'slot-1200', slot: '12:00 PM', label: '12:00 PM', startTime: '12:00 PM', endTime: '01:00 PM', startMinutes: 12 * 60 },
  { id: 'slot-1300', slot: '01:00 PM', label: '01:00 PM', startTime: '01:00 PM', endTime: '02:00 PM', startMinutes: 13 * 60 },
  { id: 'slot-1400', slot: '02:00 PM', label: '02:00 PM', startTime: '02:00 PM', endTime: '03:00 PM', startMinutes: 14 * 60 },
  { id: 'slot-1500', slot: '03:00 PM', label: '03:00 PM', startTime: '03:00 PM', endTime: '04:00 PM', startMinutes: 15 * 60 },
  { id: 'slot-1600', slot: '04:00 PM', label: '04:00 PM', startTime: '04:00 PM', endTime: '05:00 PM', startMinutes: 16 * 60 },
  { id: 'slot-1700', slot: '05:00 PM', label: '05:00 PM', startTime: '05:00 PM', endTime: '06:00 PM', startMinutes: 17 * 60 },
  { id: 'slot-1800', slot: '06:00 PM', label: '06:00 PM', startTime: '06:00 PM', endTime: '07:00 PM', startMinutes: 18 * 60 },
  { id: 'slot-1900', slot: '07:00 PM', label: '07:00 PM', startTime: '07:00 PM', endTime: '08:00 PM', startMinutes: 19 * 60 },
  { id: 'slot-2000', slot: '08:00 PM', label: '08:00 PM', startTime: '08:00 PM', endTime: '08:00 PM', startMinutes: 20 * 60 },
];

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

function getKolkataNowInfo(): { todayIso: string; currentMinutes: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDIO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  const hourNum = Number(getPart('hour')) % 24;
  const minNum = Number(getPart('minute'));

  return {
    todayIso: `${year}-${month}-${day}`,
    currentMinutes: hourNum * 60 + minNum,
  };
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
    const rawDate = Array.isArray(req.query?.date) ? req.query?.date[0] : req.query?.date;
    const date = typeof rawDate === 'string' ? rawDate.trim().slice(0, 12) : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00Z`).getTime())) {
      sendJson(res, 400, { error: 'Please select a valid date in YYYY-MM-DD format.' });
      return;
    }

    const { todayIso, currentMinutes } = getKolkataNowInfo();

    let bookings: StoredBooking[] = [];
    try {
      const fs = await import('node:fs/promises');
      const os = await import('node:os');
      const path = await import('node:path');
      const filePath =
        process.env.VERCEL === '1' || process.env.NOW_REGION
          ? path.join(os.tmpdir(), 'gn-arts-jakhal-data', 'bookings.json')
          : path.resolve(process.cwd(), '.data', 'bookings.json');
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) bookings = parsed as StoredBooking[];
    } catch {
      bookings = [];
    }

    const bookedSet = new Set<string>();
    for (const b of bookings) {
      if (b.preferredDate === date) {
        if (b.timeSlot) bookedSet.add(b.timeSlot);
        if (b.slotId) bookedSet.add(b.slotId);
      }
    }

    const isPastDate = date < todayIso;
    const isToday = date === todayIso;

    const slots = STUDIO_TIME_SLOTS.map((cfg) => {
      const isBooked = bookedSet.has(cfg.slot) || bookedSet.has(cfg.id);
      const hasPassedToday = isToday && currentMinutes >= cfg.startMinutes;
      return {
        id: cfg.id,
        slot: cfg.slot,
        label: cfg.label,
        startTime: cfg.startTime,
        endTime: cfg.endTime,
        available: !isPastDate && !isBooked && !hasPassedToday,
      };
    });

    sendJson(res, 200, { date, timezone: STUDIO_TIMEZONE, slots });
  } catch {
    sendJson(res, 500, { error: 'Unable to check studio slot availability right now.' });
  }
}
