import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import nodemailer from 'nodemailer';

export interface StudioSlotConfig {
  id: string;
  slot: string;
  label: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
}

export const STUDIO_TIMEZONE = 'Asia/Kolkata';
export const DEFAULT_STUDIO_EMAIL = 'avtarkoure99927@gmail.com';

export const STUDIO_TIME_SLOTS: readonly StudioSlotConfig[] = [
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

export interface StoredBooking {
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

export interface StoredInquiry {
  reference: string;
  name: string;
  phone: string;
  vehicle: string;
  message: string;
  createdAt: string;
}

export interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface VercelResponseLike {
  status(code: number): VercelResponseLike;
  json(payload: unknown): void;
  setHeader?(name: string, value: string): void;
}

function resolveDataDir(): string {
  if (process.env.VERCEL === '1' || process.env.NOW_REGION) {
    return path.join(os.tmpdir(), 'gn-arts-jakhal-data');
  }
  return path.resolve(process.cwd(), '.data');
}

export function getBookingsFilePath(): string {
  return path.join(resolveDataDir(), 'bookings.json');
}

export function getInquiriesFilePath(): string {
  return path.join(resolveDataDir(), 'inquiries.json');
}

export function getKolkataNowInfo(): { todayIso: string; currentMinutes: number } {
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

async function ensureDataFile(filePath: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]', 'utf8');
  }
}

export async function readJsonArray<T>(filePath: string): Promise<T[]> {
  try {
    await ensureDataFile(filePath);
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function writeJsonArray<T>(filePath: string, data: T[]): Promise<void> {
  try {
    await ensureDataFile(filePath);
    const tmpPath = `${filePath}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmpPath, filePath);
  } catch {
    // Graceful no-op if ephemeral filesystem is restricted
  }
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

export function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^\d+]/g, '').slice(0, 16);
}

export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function generateReference(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function parseJsonBody(rawBody: unknown): Record<string, unknown> {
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

export async function sendBookingEmailToStudio(booking: StoredBooking): Promise<boolean> {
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

  try {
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
