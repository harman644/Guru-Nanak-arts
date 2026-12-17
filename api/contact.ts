import {
  generateReference,
  getInquiriesFilePath,
  normalizePhone,
  parseJsonBody,
  readJsonArray,
  sanitizeText,
  writeJsonArray,
  type StoredInquiry,
  type VercelRequestLike,
  type VercelResponseLike,
} from './_lib/studioStore';

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const body = parseJsonBody(req.body);
    const name = sanitizeText(body.name, 80);
    const phone = normalizePhone(body.phone);
    const vehicle = sanitizeText(body.vehicle, 100);
    const message = sanitizeText(body.message, 800);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
      return;
    }

    if (message.length < 6) {
      res.status(400).json({ error: 'Please share a brief note about your vehicle or inquiry.' });
      return;
    }

    const inquiriesFile = getInquiriesFilePath();
    const existing = await readJsonArray<StoredInquiry>(inquiriesFile);
    const inquiry: StoredInquiry = {
      reference: generateReference('INQ'),
      name,
      phone,
      vehicle,
      message,
      createdAt: new Date().toISOString(),
    };

    existing.push(inquiry);
    await writeJsonArray(inquiriesFile, existing);

    res.status(201).json({ inquiry });
  } catch {
    res.status(500).json({
      error: 'Unable to submit your inquiry right now. Please call or WhatsApp 9992763828.',
    });
  }
}
