import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '.data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

interface StudioSlotConfig {
  id: string;
  slot: string;
  label: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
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

interface StoredInquiry {
  reference: string;
  name: string;
  phone: string;
  vehicle: string;
  message: string;
  createdAt: string;
}

async function ensureDataFile(filePath: string): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]', 'utf8');
  }
}

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  await ensureDataFile(filePath);
  const raw = await fs.readFile(filePath, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeJsonArray<T>(filePath: string, data: T[]): Promise<void> {
  await ensureDataFile(filePath);
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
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

const DEFAULT_STUDIO_EMAIL = 'avtarkoure99927@gmail.com';

async function sendBookingEmailToStudio(booking: StoredBooking): Promise<boolean> {
  const rawUser = process.env.SMTP_USER?.trim() ?? '';
  const rawPass = process.env.SMTP_APP_PASSWORD?.trim() ?? '';
  // Strip accidental spaces/hyphens copied from Google's 4x4 App Password display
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
    `Time Slot: ${booking.timeSlot}`,
    `Customer Name: ${booking.customerName}`,
    `Phone: ${booking.phone}`,
    `Selected Channels: ${booking.preferredChannels.join(', ')}`,
    `Notes: ${booking.notes || 'None'}`,
  ].join('\n');

  try {
    await transporter.sendMail({
      from: `"Guru Nanak Arts Jakhal" <${rawUser}>`,
      to: recipient,
      subject,
      text: textBody,
    });
    return true;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'EAUTH') {
      console.warn(
        'SMTP auto-email skipped: Gmail rejected SMTP_USER / SMTP_APP_PASSWORD (use a 16-character Google App Password with 2-Step Verification enabled). Booking saved normally.'
      );
    } else {
      console.warn(
        'SMTP auto-email unavailable; booking saved and client fallback links active.'
      );
    }
    return false;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', studio: 'Guru Nanak Arts Jakhal' });
  });

  app.get('/api/bookings/availability', async (req, res) => {
    try {
      const date = sanitizeText(req.query.date, 12);
      if (!isValidDateString(date)) {
        res.status(400).json({ error: 'Please select a valid date in YYYY-MM-DD format.' });
        return;
      }

      const { todayIso, currentMinutes } = getKolkataNowInfo();
      const bookings = await readJsonArray<StoredBooking>(BOOKINGS_FILE);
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

      res.json({ date, timezone: STUDIO_TIMEZONE, slots });
    } catch {
      res.status(500).json({ error: 'Unable to check studio slot availability right now.' });
    }
  });

  app.post('/api/bookings', async (req, res) => {
    try {
      const body = req.body ?? {};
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
          rawChannels.filter((c): c is (typeof allowedChannels)[number] =>
            typeof c === 'string' &&
            (allowedChannels as readonly string[]).includes(c)
          )
        )
      );
      if (preferredChannels.length === 0) {
        preferredChannels.push('WhatsApp');
      }

      if (!serviceId || !serviceName) {
        res.status(400).json({ error: 'Please select a detailing service.' });
        return;
      }
      if (!vehicleType) {
        res.status(400).json({ error: 'Please choose Car or Bike.' });
        return;
      }
      if (vehicleBrand.length < 2 || vehicleModel.length < 1) {
        res.status(400).json({ error: 'Please enter both vehicle brand and model.' });
        return;
      }
      if (!isValidDateString(preferredDate)) {
        res.status(400).json({ error: 'Please choose a valid preferred date.' });
        return;
      }

      const { todayIso, currentMinutes } = getKolkataNowInfo();
      if (preferredDate < todayIso) {
        res.status(400).json({ error: 'Preferred date cannot be in the past.' });
        return;
      }

      const matchedSlot = STUDIO_TIME_SLOTS.find(
        (cfg) =>
          (slotIdInput && cfg.id === slotIdInput) ||
          (timeSlotInput && (cfg.slot === timeSlotInput || cfg.label === timeSlotInput || cfg.id === timeSlotInput))
      );

      if (!matchedSlot) {
        res.status(400).json({ error: 'Please select a valid studio appointment slot (9:00 AM – 8:00 PM IST).' });
        return;
      }

      if (preferredDate === todayIso && currentMinutes >= matchedSlot.startMinutes) {
        res.status(400).json({
          error: `The ${matchedSlot.slot} slot for today has already passed (IST). Please select a later slot or another date.`,
        });
        return;
      }

      if (customerName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }

      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
        return;
      }

      const existing = await readJsonArray<StoredBooking>(BOOKINGS_FILE);
      const conflict = existing.some(
        (b) =>
          b.preferredDate === preferredDate &&
          (b.timeSlot === matchedSlot.slot || (b.slotId && b.slotId === matchedSlot.id))
      );
      if (conflict) {
        res.status(409).json({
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
      await writeJsonArray(BOOKINGS_FILE, existing);

      const emailSent = await sendBookingEmailToStudio(newBooking);

      res.status(201).json({ booking: newBooking, emailSent });
    } catch {
      res.status(500).json({ error: 'Unable to save your booking right now. Please try again or reach us on WhatsApp.' });
    }
  });

  app.post('/api/bookings/:reference/email', async (req, res) => {
    try {
      const reference = sanitizeText(req.params.reference, 20).toUpperCase();
      const bookings = await readJsonArray<StoredBooking>(BOOKINGS_FILE);
      const found = bookings.find((b) => b.reference === reference);
      if (!found) {
        res.status(404).json({ error: 'Booking reference not found.' });
        return;
      }

      const emailSent = await sendBookingEmailToStudio(found);
      res.json({ emailSent });
    } catch {
      res.status(500).json({ error: 'Unable to dispatch booking email.' });
    }
  });

  app.get('/api/bookings/:reference', async (req, res) => {
    try {
      const reference = sanitizeText(req.params.reference, 20).toUpperCase();
      const bookings = await readJsonArray<StoredBooking>(BOOKINGS_FILE);
      const found = bookings.find((b) => b.reference === reference);
      if (!found) {
        res.status(404).json({ error: 'Booking reference not found.' });
        return;
      }
      res.json({ booking: found });
    } catch {
      res.status(500).json({ error: 'Unable to look up booking.' });
    }
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const body = req.body ?? {};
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

      const existing = await readJsonArray<StoredInquiry>(INQUIRIES_FILE);
      const inquiry: StoredInquiry = {
        reference: generateReference('INQ'),
        name,
        phone,
        vehicle,
        message,
        createdAt: new Date().toISOString(),
      };

      existing.push(inquiry);
      await writeJsonArray(INQUIRIES_FILE, existing);

      res.status(201).json({ inquiry });
    } catch {
      res.status(500).json({ error: 'Unable to submit your inquiry right now. Please call or WhatsApp 9992763828.' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Guru Nanak Arts Jakhal studio server listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
