import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '.data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

const STUDIO_TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
] as const;

interface StoredBooking {
  reference: string;
  serviceId: string;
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

      const bookings = await readJsonArray<StoredBooking>(BOOKINGS_FILE);
      const bookedSlots = new Set(
        bookings
          .filter((b) => b.preferredDate === date)
          .map((b) => b.timeSlot)
      );

      const slots = STUDIO_TIME_SLOTS.map((slot) => ({
        slot,
        available: !bookedSlots.has(slot),
      }));

      res.json({ date, slots });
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
      const timeSlot = sanitizeText(body.timeSlot, 20);
      const customerName = sanitizeText(body.customerName, 80);
      const phone = normalizePhone(body.phone);
      const registrationNumber = sanitizeText(body.registrationNumber, 24).toUpperCase();
      const notes = sanitizeText(body.notes, 500);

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

      const todayIso = new Date().toISOString().slice(0, 10);
      if (preferredDate < todayIso) {
        res.status(400).json({ error: 'Preferred date cannot be in the past.' });
        return;
      }

      if (!STUDIO_TIME_SLOTS.includes(timeSlot as (typeof STUDIO_TIME_SLOTS)[number])) {
        res.status(400).json({ error: 'Please select a valid studio appointment slot (9:00 AM – 5:00 PM).' });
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
        (b) => b.preferredDate === preferredDate && b.timeSlot === timeSlot
      );
      if (conflict) {
        res.status(409).json({
          error: `The ${timeSlot} slot on ${preferredDate} has just been reserved. Please select another available time slot.`,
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
        timeSlot,
        customerName,
        phone,
        registrationNumber,
        notes,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
      };

      existing.push(newBooking);
      await writeJsonArray(BOOKINGS_FILE, existing);

      res.status(201).json({ booking: newBooking });
    } catch {
      res.status(500).json({ error: 'Unable to save your booking right now. Please try again or reach us on WhatsApp.' });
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
