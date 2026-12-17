import {
  getBookingsFilePath,
  readJsonArray,
  sanitizeText,
  type StoredBooking,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../_lib/studioStore';

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const rawRef = Array.isArray(req.query?.reference)
      ? req.query?.reference[0]
      : req.query?.reference;
    const reference = sanitizeText(rawRef, 20).toUpperCase();
    const bookings = await readJsonArray<StoredBooking>(getBookingsFilePath());
    const found = bookings.find((b) => b.reference === reference);
    if (!found) {
      res.status(404).json({ error: 'Booking reference not found.' });
      return;
    }
    res.status(200).json({ booking: found });
  } catch {
    res.status(500).json({ error: 'Unable to look up booking.' });
  }
}
