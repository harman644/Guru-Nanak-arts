import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

interface StoredBooking {
  reference: string;
  serviceName: string;
  vehicleType: 'Car' | 'Bike';
  vehicleBrand: string;
  vehicleModel: string;
  preferredDate: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  registrationNumber: string;
  notes: string;
  preferredChannels: ('WhatsApp' | 'Instagram' | 'Gmail')[];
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

const DEFAULT_STUDIO_EMAIL = 'avtarkoure99927@gmail.com';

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
  if (req.method !== 'POST') {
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

    const rawUser = process.env.SMTP_USER?.trim() ?? '';
    const rawPass = process.env.SMTP_APP_PASSWORD?.trim() ?? '';
    const smtpPass = rawPass.replace(/\s+/g, '');

    let emailSent = false;
    if (
      rawUser &&
      smtpPass &&
      !rawUser.startsWith('MY_') &&
      !smtpPass.startsWith('MY_') &&
      rawUser.includes('@')
    ) {
      try {
        const mod = await import('nodemailer');
        const nodemailer = mod.default ?? mod;
        const recipient = process.env.STUDIO_NOTIFICATION_EMAIL?.trim() || DEFAULT_STUDIO_EMAIL;
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: rawUser, pass: smtpPass },
        });
        await transporter.sendMail({
          from: `"Guru Nanak Arts Jakhal" <${rawUser}>`,
          to: recipient,
          subject: `New Studio Booking ${found.reference} — ${found.vehicleBrand} ${found.vehicleModel}`,
          text: [
            'Guru Nanak Arts Jakhal — New Detailing Studio Booking',
            `Reference: ${found.reference}`,
            `Service: ${found.serviceName}`,
            `Vehicle: ${found.vehicleType} — ${found.vehicleBrand} ${found.vehicleModel}`,
            `Registration: ${found.registrationNumber || 'Not provided'}`,
            `Preferred Date: ${found.preferredDate}`,
            `Time Slot: ${found.timeSlot} IST`,
            `Customer Name: ${found.customerName}`,
            `Phone: ${found.phone}`,
            `Selected Channels: ${(found.preferredChannels || []).join(', ')}`,
            `Notes: ${found.notes || 'None'}`,
          ].join('\n'),
        });
        emailSent = true;
      } catch {
        emailSent = false;
      }
    }

    sendJson(res, 200, { emailSent });
  } catch {
    sendJson(res, 500, { error: 'Unable to dispatch booking email.' });
  }
}
