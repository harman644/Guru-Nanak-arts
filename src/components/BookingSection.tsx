import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bike,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Instagram,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { SERVICES, STUDIO_INFO } from '../data/studioData';
import type { BookingRecord, DeliveryChannel, TimeSlotAvailability } from '../types';

interface BookingSectionProps {
  preselectedServiceId: string;
  preselectedVehicleType: 'Car' | 'Bike';
}

const ALL_CHANNELS: { id: DeliveryChannel; label: string; sub: string }[] = [
  { id: 'WhatsApp', label: 'WhatsApp', sub: STUDIO_INFO.phoneDisplay },
  { id: 'Instagram', label: 'Instagram', sub: `@${STUDIO_INFO.instagramHandle}` },
  { id: 'Gmail', label: 'Gmail', sub: STUDIO_INFO.studioEmail },
];

const STUDIO_TIMEZONE = 'Asia/Kolkata';

async function safeReadJson<T>(res: Response): Promise<T | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function pickStringValue(value: unknown, depth = 0): string {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed && trimmed !== '[object Object]' ? trimmed : '';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (depth < 2 && value && typeof value === 'object' && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    const candidateKeys = [
      'label',
      'slot',
      'time',
      'startTime',
      'start',
      'display',
      'value',
      'name',
      'title',
      'id',
    ];
    for (const key of candidateKeys) {
      if (key in record) {
        const extracted = pickStringValue(record[key], depth + 1);
        if (extracted) return extracted;
      }
    }
  }
  return '';
}

function toSafeErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'string') {
    const cleaned = err.trim();
    if (cleaned && cleaned !== '[object Object]' && !/pattern|json|token|unexpected/i.test(cleaned)) {
      return cleaned;
    }
    return fallback;
  }
  if (err instanceof Error) {
    const cleaned = err.message?.trim() ?? '';
    if (cleaned && cleaned !== '[object Object]' && !/pattern|json|token|unexpected/i.test(cleaned)) {
      return cleaned;
    }
    return fallback;
  }
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const candidate =
      pickStringValue(record.error) ||
      pickStringValue(record.message) ||
      pickStringValue(record.detail);
    if (candidate) return candidate;
  }
  return fallback;
}

function normalizeTimeSlotsPayload(payload: unknown): TimeSlotAvailability[] | null {
  let rawArray: unknown[] | null = null;

  if (Array.isArray(payload)) {
    rawArray = payload;
  } else if (payload && typeof payload === 'object') {
    const root = payload as Record<string, unknown>;
    const nestedData =
      root.data && typeof root.data === 'object' && !Array.isArray(root.data)
        ? (root.data as Record<string, unknown>)
        : null;

    if (Array.isArray(root.slots)) {
      rawArray = root.slots;
    } else if (Array.isArray(root.availableSlots)) {
      rawArray = root.availableSlots;
    } else if (Array.isArray(root.data)) {
      rawArray = root.data;
    } else if (nestedData && Array.isArray(nestedData.slots)) {
      rawArray = nestedData.slots;
    } else if (nestedData && Array.isArray(nestedData.availableSlots)) {
      rawArray = nestedData.availableSlots;
    }
  }

  if (!rawArray) return null;

  const normalized: TimeSlotAvailability[] = [];
  for (let i = 0; i < rawArray.length; i += 1) {
    const entry = rawArray[i];
    if (typeof entry === 'string') {
      const clean = entry.trim();
      if (clean && clean !== '[object Object]') {
        normalized.push({
          id: clean,
          slot: clean,
          label: clean,
          available: true,
        });
      }
      continue;
    }

    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      continue;
    }

    const obj = entry as Record<string, unknown>;
    const startTime = pickStringValue(obj.startTime) || pickStringValue(obj.start);
    const endTime = pickStringValue(obj.endTime) || pickStringValue(obj.end);
    const explicitSlot =
      pickStringValue(obj.slot) ||
      startTime ||
      pickStringValue(obj.time) ||
      pickStringValue(obj.value) ||
      pickStringValue(obj.label);
    const explicitLabel =
      pickStringValue(obj.label) ||
      (startTime && endTime ? `${startTime} – ${endTime}` : startTime) ||
      explicitSlot;
    const slotId = pickStringValue(obj.id) || explicitSlot || `slot-${i}`;

    if (!explicitSlot || !explicitLabel) {
      continue;
    }

    let available = true;
    if (typeof obj.available === 'boolean') {
      available = obj.available;
    } else if (typeof obj.isAvailable === 'boolean') {
      available = obj.isAvailable;
    } else if (typeof obj.booked === 'boolean') {
      available = !obj.booked;
    } else if (typeof obj.isBooked === 'boolean') {
      available = !obj.isBooked;
    } else if (typeof obj.status === 'string') {
      const st = obj.status.trim().toLowerCase();
      if (st === 'booked' || st === 'reserved' || st === 'unavailable') {
        available = false;
      }
    }

    normalized.push({
      id: slotId,
      slot: explicitSlot,
      label: explicitLabel,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      available,
    });
  }

  return normalized;
}

function getTodayIso(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: STUDIO_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback below if Intl timeZone unsupported
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatKolkataDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const utcMidday = new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: STUDIO_TIMEZONE,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(utcMidday);
  } catch {
    return isoDate;
  }
}

function copyTextReliably(text: string): boolean {
  if (!text || typeof document === 'undefined') return false;

  let succeeded = false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
  } catch {
    succeeded = false;
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
    succeeded = true;
  }

  return succeeded;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  preselectedServiceId,
  preselectedVehicleType,
}) => {
  const [serviceId, setServiceId] = useState(preselectedServiceId || SERVICES[0].id);
  const [vehicleType, setVehicleType] = useState<'Car' | 'Bike'>(preselectedVehicleType || 'Car');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [timeSlot, setTimeSlot] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [preferredChannels, setPreferredChannels] = useState<DeliveryChannel[]>([
    'WhatsApp',
    'Instagram',
    'Gmail',
  ]);

  const [slots, setSlots] = useState<TimeSlotAvailability[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slotsRefreshCount, setSlotsRefreshCount] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [emailAutoSent, setEmailAutoSent] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState<string | null>(null);
  const [instagramCopied, setInstagramCopied] = useState(false);

  useEffect(() => {
    if (preselectedServiceId) setServiceId(preselectedServiceId);
  }, [preselectedServiceId]);

  useEffect(() => {
    if (preselectedVehicleType) setVehicleType(preselectedVehicleType);
  }, [preselectedVehicleType]);

  // Fetch real-time slot availability for the selected date (Asia/Kolkata)
  useEffect(() => {
    if (!preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      setSlots([]);
      setTimeSlot('');
      setSlotsLoading(false);
      setSlotsError('Please select a valid appointment date.');
      return;
    }

    let cancelled = false;
    setSlotsLoading(true);
    setSlotsError(null);

    fetch(`/api/bookings/availability?date=${encodeURIComponent(preferredDate)}`, {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        const data = await safeReadJson<Record<string, unknown>>(res);
        if (!res.ok) {
          throw new Error(
            toSafeErrorMessage(
              data?.error ?? data,
              'Could not load available time slots. Please try again.'
            )
          );
        }
        const normalized = normalizeTimeSlotsPayload(data);
        if (!normalized) {
          throw new Error('Received invalid slot availability data from studio server.');
        }
        return normalized;
      })
      .then((normalizedSlots) => {
        if (cancelled) return;
        setSlots(normalizedSlots);
        const freeSlots = normalizedSlots.filter((s) => s.available);
        setTimeSlot((prevSlot) => {
          const currentStillFree = freeSlots.some((s) => s.slot === prevSlot);
          if (currentStillFree) return prevSlot;
          return freeSlots[0] ? freeSlots[0].slot : '';
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSlots([]);
        setTimeSlot('');
        setSlotsError(
          toSafeErrorMessage(
            err,
            'Unable to fetch available time slots right now. Please tap Retry.'
          )
        );
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [preferredDate, confirmedBooking, slotsRefreshCount]);

  const availableSlots = slots.filter((s) => s.available);
  const selectedSlotObj = availableSlots.find((s) => s.slot === timeSlot) ?? null;

  const selectedService =
    SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const toggleChannel = (channel: DeliveryChannel) => {
    setPreferredChannels((prev) => {
      if (prev.includes(channel)) {
        return prev.length > 1 ? prev.filter((c) => c !== channel) : prev;
      }
      return [...prev, channel];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedService) {
      setFormError('Please select a detailing service.');
      return;
    }
    if (vehicleBrand.trim().length < 2) {
      setFormError('Please enter your vehicle brand (e.g. Toyota, Hyundai, Royal Enfield).');
      return;
    }
    if (vehicleModel.trim().length < 1) {
      setFormError('Please enter your vehicle model.');
      return;
    }
    if (!preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      setFormError('Please select your preferred appointment date.');
      return;
    }
    if (!selectedSlotObj) {
      setFormError('Please choose an available studio time slot.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 10 || cleanDigits.length > 15) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          serviceId: selectedService.id,
          serviceName: selectedService.title,
          vehicleType,
          vehicleBrand: vehicleBrand.trim(),
          vehicleModel: vehicleModel.trim(),
          preferredDate,
          slotId: selectedSlotObj.id,
          timeSlot: selectedSlotObj.slot,
          customerName: customerName.trim(),
          phone: phone.trim(),
          registrationNumber: registrationNumber.trim(),
          notes: notes.trim(),
          preferredChannels,
        }),
      });

      const payload = await safeReadJson<{
        booking?: BookingRecord;
        emailSent?: boolean;
        error?: unknown;
      }>(response);

      if (!response.ok || !payload?.booking) {
        throw new Error(
          toSafeErrorMessage(
            payload?.error,
            'Unable to reach the studio booking server right now. Please try again or contact us on WhatsApp or Gmail.'
          )
        );
      }

      setConfirmedBooking(payload.booking);
      setEmailAutoSent(Boolean(payload.emailSent));
    } catch (err: unknown) {
      setFormError(
        toSafeErrorMessage(
          err,
          'Unable to save booking right now. Please try again or contact us on WhatsApp.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewBooking = () => {
    setConfirmedBooking(null);
    setEmailAutoSent(false);
    setVehicleBrand('');
    setVehicleModel('');
    setRegistrationNumber('');
    setNotes('');
    setFormError(null);
    setCopiedBanner(null);
    setInstagramCopied(false);
  };

  const formattedBookingDate = confirmedBooking
    ? formatKolkataDate(confirmedBooking.preferredDate)
    : '';

  const bookingSummaryText = confirmedBooking
    ? `Hello Guru Nanak Arts Jakhal,\n\nNew Detailing Studio Booking:\n- Reference: ${confirmedBooking.reference}\n- Service: ${confirmedBooking.serviceName}\n- Vehicle: ${confirmedBooking.vehicleType} - ${confirmedBooking.vehicleBrand} ${confirmedBooking.vehicleModel}${
        confirmedBooking.registrationNumber
          ? ` (${confirmedBooking.registrationNumber})`
          : ''
      }\n- Date & Slot: ${formattedBookingDate} (${confirmedBooking.preferredDate}) at ${confirmedBooking.timeSlot} IST\n- Client Name: ${confirmedBooking.customerName}\n- Phone: ${confirmedBooking.phone}${
        confirmedBooking.notes ? `\n- Notes: ${confirmedBooking.notes}` : ''
      }\n\nPlease confirm my studio bay.`
    : '';

  const emailSubject = confirmedBooking
    ? `Studio Booking ${confirmedBooking.reference} — ${confirmedBooking.vehicleBrand} ${confirmedBooking.vehicleModel}`
    : '';

  const whatsappConfirmHref = confirmedBooking
    ? `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(bookingSummaryText)}`
    : '#';

  const gmailWebHref = confirmedBooking
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        STUDIO_INFO.studioEmail
      )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(bookingSummaryText)}`
    : '#';

  const mailtoHref = confirmedBooking
    ? `mailto:${STUDIO_INFO.studioEmail}?subject=${encodeURIComponent(
        emailSubject
      )}&body=${encodeURIComponent(bookingSummaryText.replace(/\n/g, '\r\n'))}`
    : '#';

  const copyBookingText = (msg: string): boolean => {
    if (!bookingSummaryText) return false;
    const ok = copyTextReliably(bookingSummaryText);
    setCopiedBanner(
      ok ? msg : 'Select and copy the booking summary box below before opening Instagram.'
    );
    window.setTimeout(() => setCopiedBanner(null), 5000);
    return ok;
  };

  const handleNativeShare = async () => {
    if (!bookingSummaryText || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({
        title: emailSubject || 'Guru Nanak Arts Jakhal Booking',
        text: bookingSummaryText,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const canUseWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const triggerServerEmailIfConfigured = () => {
    if (!confirmedBooking || emailAutoSent) return;
    fetch(`/api/bookings/${encodeURIComponent(confirmedBooking.reference)}/email`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
    })
      .then((r) => safeReadJson<{ emailSent?: boolean }>(r))
      .then((d) => {
        if (d?.emailSent) setEmailAutoSent(true);
      })
      .catch(() => {});
  };

  return (
    <section
      id="booking"
      className="relative overflow-hidden bg-[#080808] py-24 sm:py-32"
    >
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Studio Concierge Column */}
          <div className="flex flex-col justify-between min-w-0 lg:col-span-5">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
                06 · Reserve Your Bay
              </p>
              <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#F4F0E8]">
                Book Your Studio
                <span className="block italic text-[#D4AF37]">Detailing Slot</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-[1.75] text-[#F4F0E8]/72">
                Select your treatment, tell us about your car or motorcycle, and reserve
                an available time slot at our Jakhal Mandi detailing studio. Send your
                confirmed booking directly to WhatsApp, Instagram, or Gmail.
              </p>

              <div className="mt-8 space-y-4 rounded-sm border border-white/10 bg-carbon-weave p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#F4F0E8]/60">Studio Hours</span>
                  <span className="font-medium text-[#F4F0E8] tabular-nums">
                    {STUDIO_INFO.hours}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#F4F0E8]/60">Studio Lead</span>
                  <span className="font-medium text-[#F4F0E8]">{STUDIO_INFO.owner}</span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#F4F0E8]/60">Direct Line</span>
                  <a
                    href={`tel:${STUDIO_INFO.phoneRaw}`}
                    className="font-medium text-[#D4AF37] tabular-nums hover:underline"
                  >
                    {STUDIO_INFO.phoneDisplay}
                  </a>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-[#F4F0E8]/60">Studio Gmail</span>
                  <a
                    href={`mailto:${STUDIO_INFO.studioEmail}`}
                    className="truncate font-medium text-[#F4F0E8] hover:text-[#D4AF37]"
                  >
                    {STUDIO_INFO.studioEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-sm border border-[#D4AF37]/25 bg-[#121212] p-6">
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                Prefer Instant Messaging?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#F4F0E8]/70">
                Book directly via WhatsApp, Instagram DM, or Gmail—share photos of your
                car or bike for quick paint advice and custom package consultation.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(
                    'Hello Guru Nanak Arts Jakhal, I would like to book a detailing slot for my vehicle.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#080808]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={STUDIO_INFO.instagramDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#080808]"
                >
                  <Instagram className="h-4 w-4" />
                  <span>Instagram</span>
                </a>
                <a
                  href={`mailto:${STUDIO_INFO.studioEmail}?subject=${encodeURIComponent(
                    'Detailing Booking Inquiry — Guru Nanak Arts Jakhal'
                  )}&body=${encodeURIComponent(
                    'Hello Guru Nanak Arts Jakhal,\r\n\r\nI would like to book a detailing slot for my vehicle.'
                  )}`}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#080808]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Gmail</span>
                </a>
                <a
                  href={`tel:${STUDIO_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F4F0E8]/85 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call {STUDIO_INFO.phoneRaw}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Interactive Booking Form / Confirmation Card */}
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-sm border border-[#D4AF37]/30 bg-[#121212] p-5 sm:p-9"
            >
              {confirmedBooking ? (
                <div className="space-y-7">
                  <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                          Slot Reserved &amp; Stored
                        </p>
                        <h3 className="mt-0.5 font-editorial text-3xl text-[#F4F0E8]">
                          Booking Confirmed
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-sm border border-[#D4AF37]/40 bg-[#080808] px-4 py-2 text-left sm:text-right">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8]/55">
                        Booking Reference
                      </p>
                      <p className="font-mono text-base font-semibold tracking-wider text-[#D4AF37] tabular-nums">
                        {confirmedBooking.reference}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-4 rounded-sm border border-white/10 bg-[#151515] p-5 sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/50">
                        Selected Service
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F0E8]">
                        {confirmedBooking.serviceName}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/50">
                        Vehicle
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F0E8]">
                        {confirmedBooking.vehicleType} · {confirmedBooking.vehicleBrand}{' '}
                        {confirmedBooking.vehicleModel}
                        {confirmedBooking.registrationNumber
                          ? ` (${confirmedBooking.registrationNumber})`
                          : ''}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/50">
                        Preferred Date &amp; Slot (IST)
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#D4AF37] tabular-nums">
                        {formattedBookingDate} · {confirmedBooking.timeSlot} IST
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/50">
                        Client Contact
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F0E8] tabular-nums">
                        {confirmedBooking.customerName} · {confirmedBooking.phone}
                      </dd>
                    </div>

                    {confirmedBooking.notes && (
                      <div className="sm:col-span-2 border-t border-white/10 pt-3">
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/50">
                          Service Notes
                        </dt>
                        <dd className="mt-1 text-sm text-[#F4F0E8]/80">
                          {confirmedBooking.notes}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Send Booking via Selected Channels */}
                  <div className="rounded-sm border border-[#D4AF37]/25 bg-[#0A0A0A] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                        Send Complete Booking Summary
                      </p>
                      <div className="flex items-center gap-3">
                        {canUseWebShare && (
                          <button
                            type="button"
                            onClick={handleNativeShare}
                            className="inline-flex items-center gap-1.5 text-xs text-[#C9A86A] hover:text-[#D4AF37] cursor-pointer"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>Share</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            copyBookingText('Full booking summary copied to clipboard.')
                          }
                          className="inline-flex items-center gap-1.5 text-xs text-[#C9A86A] hover:text-[#D4AF37] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Summary</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F0E8]/65">
                      {emailAutoSent ? (
                        <span className="text-[#D4AF37]">
                          All booking details have been automatically emailed to{' '}
                          {STUDIO_INFO.studioEmail}.{' '}
                        </span>
                      ) : (
                        <span>
                          WhatsApp &amp; Gmail auto-fill the full booking message below. For
                          Instagram DM (which restricts external auto-fill), tap Instagram below
                          to copy your full summary first, then paste in the chat box.
                        </span>
                      )}
                    </p>

                    {/* Visible Ready-to-Send Summary Preview */}
                    <div className="mt-3 rounded-sm border border-white/10 bg-[#121212] p-3.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                        Prepared Message Summary
                      </p>
                      <pre className="mt-1.5 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#F4F0E8]/85 select-all">
                        {bookingSummaryText}
                      </pre>
                    </div>

                    {copiedBanner && (
                      <p
                        role="status"
                        className="mt-3 rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-xs text-[#D4AF37]"
                      >
                        {copiedBanner}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <a
                        href={whatsappConfirmHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-2 rounded-sm px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                          (confirmedBooking.preferredChannels ?? preferredChannels).includes(
                            'WhatsApp'
                          )
                            ? 'bg-[#D4AF37] text-[#080808] hover:bg-[#C9A86A]'
                            : 'border border-white/15 bg-[#151515] text-[#F4F0E8]/85 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                        }`}
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" />
                        <span>WhatsApp</span>
                      </a>

                      {instagramCopied ? (
                        <a
                          href={STUDIO_INFO.instagramDmUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#D4AF37] bg-[#D4AF37]/20 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#080808]"
                        >
                          <Instagram className="h-4 w-4 shrink-0" />
                          <span>Open Insta &amp; Paste</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            copyBookingText(
                              'Summary copied! Now tap "Open Insta & Paste" and paste it into the Instagram message box.'
                            );
                            setInstagramCopied(true);
                            triggerServerEmailIfConfigured();
                          }}
                          className={`inline-flex items-center justify-center gap-2 rounded-sm px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                            (confirmedBooking.preferredChannels ?? preferredChannels).includes(
                              'Instagram'
                            )
                              ? 'bg-[#D4AF37] text-[#080808] hover:bg-[#C9A86A]'
                              : 'border border-white/15 bg-[#151515] text-[#F4F0E8]/85 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                          }`}
                        >
                          <Instagram className="h-4 w-4 shrink-0" />
                          <span>Instagram</span>
                        </button>
                      )}

                      <a
                        href={mailtoHref}
                        onClick={() => {
                          copyBookingText(
                            `Opening email to ${STUDIO_INFO.studioEmail} with your full summary (also copied as backup).`
                          );
                          triggerServerEmailIfConfigured();
                        }}
                        className={`inline-flex items-center justify-center gap-2 rounded-sm px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                          (confirmedBooking.preferredChannels ?? preferredChannels).includes(
                            'Gmail'
                          )
                            ? 'bg-[#D4AF37] text-[#080808] hover:bg-[#C9A86A]'
                            : 'border border-white/15 bg-[#151515] text-[#F4F0E8]/85 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                        }`}
                      >
                        <Mail className="h-4 w-4 shrink-0" />
                        <span>Gmail</span>
                      </a>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F4F0E8]/55">
                      <a
                        href={gmailWebHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#D4AF37]"
                      >
                        Open in Gmail Web (Desktop)
                      </a>
                      <span>Recipient: {STUDIO_INFO.studioEmail}</span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={resetForNewBooking}
                      className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/20 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Book Another Vehicle</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Step 1: Service Selection */}
                  <div className="min-w-0">
                    <label
                      htmlFor="booking-service"
                      className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                    >
                      1. Select Service
                    </label>
                    <select
                      id="booking-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] focus:border-[#D4AF37] focus:outline-none"
                    >
                      {SERVICES.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.categoryLabel} — {svc.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Vehicle Type (Car or Bike) & Make/Model */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="min-w-0 sm:col-span-4">
                      <span className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                        2. Vehicle Type
                      </span>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {(['Car', 'Bike'] as const).map((type) => {
                          const active = vehicleType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setVehicleType(type)}
                              className={`flex items-center justify-center gap-2 rounded-sm border py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                                  : 'border-white/15 bg-[#0A0A0A] text-[#F4F0E8]/75 hover:border-[#D4AF37]/50'
                              }`}
                            >
                              {type === 'Car' ? (
                                <Car className="h-4 w-4" />
                              ) : (
                                <Bike className="h-4 w-4" />
                              )}
                              <span>{type}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="min-w-0 sm:col-span-4">
                      <label
                        htmlFor="vehicle-brand"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        3. Vehicle Brand *
                      </label>
                      <input
                        id="vehicle-brand"
                        type="text"
                        required
                        value={vehicleBrand}
                        onChange={(e) => setVehicleBrand(e.target.value)}
                        placeholder={vehicleType === 'Car' ? 'e.g. Toyota, BMW' : 'e.g. Royal Enfield'}
                        className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0 sm:col-span-4">
                      <label
                        htmlFor="vehicle-model"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        4. Vehicle Model *
                      </label>
                      <input
                        id="vehicle-model"
                        type="text"
                        required
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder={vehicleType === 'Car' ? 'e.g. Fortuner Legender' : 'e.g. Interceptor 650'}
                        className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 3: Preferred Date & Live Available Time Slots */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="min-w-0 sm:col-span-5">
                      <label
                        htmlFor="preferred-date"
                        className="flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>5. Preferred Date *</span>
                      </label>
                      <input
                        id="preferred-date"
                        type="date"
                        required
                        min={getTodayIso()}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-2 block w-full min-w-0 max-w-full box-border appearance-none rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] tabular-nums focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0 sm:col-span-7">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>6. Available Time Slot *</span>
                        </span>
                        <span className="text-[11px] text-[#F4F0E8]/50">IST (Asia/Kolkata)</span>
                      </div>

                      {slotsLoading ? (
                        <div className="mt-2 flex items-center gap-2 rounded-sm border border-white/10 bg-[#0A0A0A] px-4 py-3 text-xs text-[#F4F0E8]/75">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF37]" />
                          <span>Loading available slots…</span>
                        </div>
                      ) : slotsError ? (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E31B23]/40 bg-[#B51220]/10 px-3.5 py-2.5">
                          <p className="text-xs text-[#E31B23]">{slotsError}</p>
                          <button
                            type="button"
                            onClick={() => setSlotsRefreshCount((c) => c + 1)}
                            className="rounded-sm border border-[#D4AF37]/40 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] cursor-pointer"
                          >
                            Retry
                          </button>
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <div className="mt-2 rounded-sm border border-white/10 bg-[#0A0A0A] px-4 py-3 text-xs text-[#F4F0E8]/75">
                          No available slots for this date. Please select another date.
                        </div>
                      ) : (
                        <>
                          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {availableSlots.map((slotObj) => {
                              const selected = timeSlot === slotObj.slot;
                              const displayText =
                                typeof slotObj.label === 'string'
                                  ? slotObj.label
                                  : String(slotObj.slot);
                              return (
                                <button
                                  key={slotObj.id}
                                  type="button"
                                  onClick={() => setTimeSlot(slotObj.slot)}
                                  aria-pressed={selected}
                                  className={`rounded-sm border px-3 py-2.5 text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                                    selected
                                      ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808] font-semibold'
                                      : 'border-white/15 bg-[#0A0A0A] text-[#F4F0E8]/85 hover:border-[#D4AF37]/50'
                                  }`}
                                >
                                  {displayText}
                                </button>
                              );
                            })}
                          </div>
                          {selectedSlotObj && (
                            <p className="mt-2 text-[11px] text-[#F4F0E8]/55 tabular-nums">
                              {selectedSlotObj.startTime &&
                              selectedSlotObj.endTime &&
                              selectedSlotObj.startTime !== selectedSlotObj.endTime
                                ? `Selected studio window: ${selectedSlotObj.startTime} – ${selectedSlotObj.endTime} IST`
                                : `Selected studio slot: ${selectedSlotObj.label} IST (studio hours: 9:00 AM – 8:00 PM)`}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Step 4: Customer Details */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="customer-name"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        7. Your Name *
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name"
                        className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="customer-phone"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        8. Phone Number *
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] tabular-nums placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="vehicle-reg"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                      >
                        9. Reg. Number (Optional)
                      </label>
                      <input
                        id="vehicle-reg"
                        type="text"
                        value={registrationNumber}
                        onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
                        placeholder="e.g. HR 22 XX 0001"
                        className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm uppercase text-[#F4F0E8] placeholder:normal-case placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 5: Additional Service Notes */}
                  <div className="min-w-0">
                    <label
                      htmlFor="service-notes"
                      className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]"
                    >
                      10. Additional Service Notes (Optional)
                    </label>
                    <textarea
                      id="service-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Mention any paint swirl concerns, PPF finish preference (Gloss or Matte), or specific interior areas..."
                      className="mt-2 block w-full min-w-0 max-w-full rounded-sm border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {/* Step 6: Delivery Channels (WhatsApp, Instagram, Gmail) */}
                  <div className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                      11. Send Booking Copy To (Select One or More)
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {ALL_CHANNELS.map((ch) => {
                        const active = preferredChannels.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => toggleChannel(ch.id)}
                            aria-pressed={active}
                            className={`flex items-center justify-between gap-2 rounded-sm border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#D4AF37] bg-[#D4AF37]/12 text-[#F4F0E8]'
                                : 'border-white/15 bg-[#0A0A0A] text-[#F4F0E8]/60 hover:border-[#D4AF37]/40'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {ch.id === 'WhatsApp' && (
                                <MessageCircle className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                              )}
                              {ch.id === 'Instagram' && (
                                <Instagram className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                              )}
                              {ch.id === 'Gmail' && (
                                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                                  {ch.label}
                                </p>
                                <p className="truncate text-[10px] text-[#F4F0E8]/55">
                                  {ch.sub}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                                active
                                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                                  : 'border-white/25'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-sm border border-[#E31B23]/50 bg-[#B51220]/15 px-4 py-3 text-xs text-[#F4F0E8]"
                    >
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#D4AF37] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#080808] transition-all hover:bg-[#C9A86A] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Reserving Your Studio Slot...</span>
                      </>
                    ) : (
                      <span>Confirm Studio Booking</span>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
