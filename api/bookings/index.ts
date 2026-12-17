import {
  STUDIO_TIMEZONE,
  STUDIO_TIME_SLOTS,
  generateReference,
  getBookingsFilePath,
  getKolkataNowInfo,
  isValidDateString,
  normalizePhone,
  parseJsonBody,
  readJsonArray,
  sanitizeText,
  sendBookingEmailToStudio,
  writeJsonArray,
  type StoredBooking,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../_lib/studioStore';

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
        (timeSlotInput &&
          (cfg.slot === timeSlotInput || cfg.label === timeSlotInput || cfg.id === timeSlotInput))
    );

    if (!matchedSlot) {
      res.status(400).json({
        error: 'Please select a valid studio appointment slot (9:00 AM – 8:00 PM IST).',
      });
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

    const bookingsFile = getBookingsFilePath();
    const existing = await readJsonArray<StoredBooking>(bookingsFile);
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
    await writeJsonArray(bookingsFile, existing);

    const emailSent = await sendBookingEmailToStudio(newBooking);
    res.status(201).json({ booking: newBooking, emailSent });
  } catch {
    res.status(500).json({
      error: 'Unable to save your booking right now. Please try again or reach us on WhatsApp.',
    });
  }
}
