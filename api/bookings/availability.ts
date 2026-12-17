import {
  STUDIO_TIMEZONE,
  STUDIO_TIME_SLOTS,
  getBookingsFilePath,
  getKolkataNowInfo,
  isValidDateString,
  readJsonArray,
  sanitizeText,
  type StoredBooking,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../_lib/studioStore';

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const rawDate = Array.isArray(req.query?.date) ? req.query?.date[0] : req.query?.date;
    const date = sanitizeText(rawDate, 12);
    if (!isValidDateString(date)) {
      res.status(400).json({ error: 'Please select a valid date in YYYY-MM-DD format.' });
      return;
    }

    const { todayIso, currentMinutes } = getKolkataNowInfo();
    const bookings = await readJsonArray<StoredBooking>(getBookingsFilePath());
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

    res.status(200).json({ date, timezone: STUDIO_TIMEZONE, slots });
  } catch {
    res.status(500).json({ error: 'Unable to check studio slot availability right now.' });
  }
}
