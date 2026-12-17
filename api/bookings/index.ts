import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

interface StudioSlotConfig {
  id: string;
  slot: string;
  label: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
}

interface StoredBooking {
  reference: string;
  serviceId: string;
  serviceName: string;
  vehicleType: 'Car' | 'Bike';
  vehicleBrand: string;
  vehicleModel: string;
  preferredDate: string;
  timeSlot: string;
  slotId?: string;
  timezone?: string;
  customerName: string;
  phone: string;
  registrationNumber: string;
  notes: string;
  preferredChannels: ('WhatsApp' | 'Instagram' | 'Gmail')[];
  status: 'Confirmed';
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

const STUDIO_TIMEZONE = 'Asia/Kolkata';
const DEFAULT_STUDIO_EMAIL = 'avtarkoure99927@gmail.com';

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

function getBookingsFilePath(): string {
  const dir =
    process.env.VERCEL === '1' || process.env.NOW_REGION
      ? path.join(os.tmpdir(), 'gn-arts-jakhal-data')
      : path.resolve(process.cwd(), '.data');
  return path.join(dir, 'bookings.json');
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^\d+]/g, '').slice(0, 16);
}

function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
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

async function sendBookingEmailToStudio(booking: StoredBooking): Promise<boolean> {
  const rawUser = process.env.SMTP_USER?.trim() ?? '';
  const rawPass = process.env.SMTP_APP_PASSWORD?.trim() ?? '';
  const smtpPass = rawPass.replace(/\s+/g, '');

  if (
    !rawUser ||
    !smtpPass ||
    rawUser.startsWith('MY_') ||
    smtpPass.startsWith('MY_') ||
    !rawUser.includes('@')
  ) {
    return false;
  }

  try {
    const mod = await import('nodemailer');
    const nodemailer = mod.default ?? mod;
    const recipient = process.env.STUDIO_NOTIFICATION_EMAIL?.trim() || DEFAULT_STUDIO_EMAIL;
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: rawUser,
        pass: smtpPass,
      },
    });

    const subject = `New Studio Booking ${booking.reference} — ${booking.vehicleBrand} ${booking.vehicleModel}`;
    const textBody = [
      'Guru Nanak Arts Jakhal — New Detailing Studio Booking',
      `Reference: ${booking.reference}`,
      `Service: ${booking.serviceName}`,
      `Vehicle: ${booking.vehicleType} — ${booking.vehicleBrand} ${booking.vehicleModel}`,
      `Registration: ${booking.registrationNumber || 'Not provided'}`,
      `Preferred Date: ${booking.preferredDate}`,
      `Time Slot: ${booking.timeSlot} IST`,
      `Customer Name: ${booking.customerName}`,
      `Phone: ${booking.phone}`,
      `Selected Channels: ${booking.preferredChannels.join(', ')}`,
      `Notes: ${booking.notes || 'None'}`,
    ].join('\n');

    await transporter.sendMail({
      from: `"Guru Nanak Arts Jakhal" <${rawUser}>`,
      to: recipient,
      subject,
      text: textBody,
    });
    return true;
  } catch {
    return false;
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
    const body = parseJsonBody(req.body);
    const serviceId = sanitizeText(body.serviceId, 80);
    const serviceName = sanitizeText(body.serviceName, 120);
    const vehicleType = body.vehicleType === 'Bike' ? 'Bike' : body.vehicleType === 'Car' ? 'Car' : null;
    const vehicleBrand = sanitizeText(body.vehicleBrand, 80);
    const vehicleModel = sanitizeText(body.vehicleModel, 80);
    const preferredDate = sanitizeText(body.preferredDate, 12);
    const slotIdInput = sanitizeText(body.slotId, 40);
    const timeSlotInput = sanitizeText(body.timeSlot, 40);
    const customerName = sanitizeText(body.customerName, 80);
    const phone = normalizePhone(body.phone);
    const registrationNumber = sanitizeText(body.registrationNumber, 24).toUpperCase();
    const notes = sanitizeText(body.notes, 500);

    const allowedChannels = ['WhatsApp', 'Instagram', 'Gmail'] as const;
    const rawChannels: unknown[] = Array.isArray(body.preferredChannels)
      ? body.preferredChannels
      : ['WhatsApp', 'Instagram', 'Gmail'];
    const preferredChannels = Array.from(
      new Set(
        rawChannels.filter(
          (c): c is (typeof allowedChannels)[number] =>
            typeof c === 'string' && (allowedChannels as readonly string[]).includes(c)
        )
      )
    );
    if (preferredChannels.length === 0) {
      preferredChannels.push('WhatsApp');
    }

    if (!serviceId || !serviceName) {
      sendJson(res, 400, { error: 'Please select a detailing service.' });
      return;
    }
    if (!vehicleType) {
      sendJson(res, 400, { error: 'Please choose Car or Bike.' });
      return;
    }
    if (vehicleBrand.length < 2 || vehicleModel.length < 1) {
      sendJson(res, 400, { error: 'Please enter both vehicle brand and model.' });
      return;
    }
    if (!isValidDateString(preferredDate)) {
      sendJson(res, 400, { error: 'Please choose a valid preferred date.' });
      return;
    }

    const { todayIso, currentMinutes } = getKolkataNowInfo();
    if (preferredDate < todayIso) {
      sendJson(res, 400, { error: 'Preferred date cannot be in the past.' });
      return;
    }

    const matchedSlot = STUDIO_TIME_SLOTS.find(
      (cfg) =>
        (slotIdInput && cfg.id === slotIdInput) ||
        (timeSlotInput &&
          (cfg.slot === timeSlotInput || cfg.label === timeSlotInput || cfg.id === timeSlotInput))
    );

    if (!matchedSlot) {
      sendJson(res, 400, {
        error: 'Please select a valid studio appointment slot (9:00 AM – 8:00 PM IST).',
      });
      return;
    }

    if (preferredDate === todayIso && currentMinutes >= matchedSlot.startMinutes) {
      sendJson(res, 400, {
        error: `The ${matchedSlot.slot} slot for today has already passed (IST). Please select a later slot or another date.`,
      });
      return;
    }

    if (customerName.length < 2) {
      sendJson(res, 400, { error: 'Please enter your full name.' });
      return;
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    const bookingsFile = getBookingsFilePath();
    let existing: StoredBooking[] = [];
    try {
      const raw = await fs.readFile(bookingsFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed as StoredBooking[];
    } catch {
      existing = [];
    }

    const conflict = existing.some(
      (b) =>
        b.preferredDate === preferredDate &&
        (b.timeSlot === matchedSlot.slot || (b.slotId && b.slotId === matchedSlot.id))
    );
    if (conflict) {
      sendJson(res, 409, {
        error: `The ${matchedSlot.slot} slot on ${preferredDate} has just been reserved. Please select another available time slot.`,
      });
      return;
    }

    let reference = generateReference('GNA');
    const existingRefs = new Set(existing.map((b) => b.reference));
    while (existingRefs.has(reference)) {
      reference = generateReference('GNA');
    }

    const newBooking: StoredBooking = {
      reference,
      serviceId,
      serviceName,
      vehicleType,
      vehicleBrand,
      vehicleModel,
      preferredDate,
      timeSlot: matchedSlot.slot,
      slotId: matchedSlot.id,
      timezone: STUDIO_TIMEZONE,
      customerName,
      phone,
      registrationNumber,
      notes,
      preferredChannels,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    existing.push(newBooking);
    try {
      await fs.mkdir(path.dirname(bookingsFile), { recursive: true });
      const tmpPath = `${bookingsFile}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(existing, null, 2), 'utf8');
      await fs.rename(tmpPath, bookingsFile);
    } catch {
      // Non-fatal on ephemeral read-only environments
    }

    const emailSent = await sendBookingEmailToStudio(newBooking);
    sendJson(res, 201, { booking: newBooking, emailSent });
  } catch {
    sendJson(res, 500, {
      error: 'Unable to save your booking right now. Please try again or reach us on WhatsApp.',
    });
  }
}
