import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  User,
} from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';
import { StudioMap } from './StudioMap';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (message.trim().length < 6) {
      setError('Please enter a brief message about your vehicle or inquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          vehicle: vehicle.trim(),
          message: message.trim(),
        }),
      });
      const rawText = await res.text();
      let data: { inquiry?: { reference?: string }; error?: string } | null = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }
      if (!res.ok || !data?.inquiry?.reference) {
        throw new Error(data?.error || 'Could not send inquiry. Please call or WhatsApp 9992763828.');
      }
      setSubmittedRef(data.inquiry.reference);
      setName('');
      setPhone('');
      setVehicle('');
      setMessage('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg && !/pattern|json|token|unexpected/i.test(msg)
          ? msg
          : 'Unable to submit inquiry right now. Please call or WhatsApp 9992763828.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#0A0A0A] py-24 sm:py-32"
    >
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
            07 · Visit The Studio
          </p>
          <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#F4F0E8]">
            Guru Nanak Arts Jakhal
            <span className="block italic text-[#D4AF37]">Directions &amp; Contact</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Business Info + Google Map */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-white/10 bg-[#151515] p-5">
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                  <MapPin className="h-4 w-4 text-[#D4AF37]" />
                  <span>Studio Address</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F0E8]/85">
                  {STUDIO_INFO.address}
                </p>
              </div>

              <div className="rounded-sm border border-white/10 bg-[#151515] p-5">
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                  <Clock className="h-4 w-4 text-[#D4AF37]" />
                  <span>Business Hours &amp; Lead</span>
                </div>
                <p className="mt-3 text-sm font-medium text-[#F4F0E8] tabular-nums">
                  {STUDIO_INFO.hours}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#F4F0E8]/65">
                  <User className="h-3.5 w-3.5 text-[#C9A86A]" />
                  <span>Owner: {STUDIO_INFO.owner}</span>
                </p>
              </div>
            </div>

            {/* Interactive Google Map */}
            <StudioMap />

            {/* Direct Action Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={STUDIO_INFO.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#D4AF37] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#080808] transition-colors hover:bg-[#C9A86A]"
              >
                <Navigation className="h-4 w-4" />
                <span>Google Directions</span>
              </a>

              <a
                href={STUDIO_INFO.appleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <MapPin className="h-4 w-4 text-[#D4AF37]" />
                <span>Apple Maps</span>
              </a>

              <a
                href={`tel:${STUDIO_INFO.phoneRaw}`}
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Phone className="h-4 w-4 text-[#D4AF37]" />
                <span className="tabular-nums">Call {STUDIO_INFO.phoneRaw}</span>
              </a>

              <a
                href={`https://wa.me/${STUDIO_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F4F0E8]/90 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                <span>WhatsApp</span>
              </a>

              <a
                href={STUDIO_INFO.instagramDmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F4F0E8]/90 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Instagram className="h-4 w-4 text-[#D4AF37]" />
                <span>Book on Insta</span>
              </a>

              <a
                href={`mailto:${STUDIO_INFO.studioEmail}?subject=${encodeURIComponent(
                  'Studio Inquiry — Guru Nanak Arts Jakhal'
                )}`}
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F4F0E8]/90 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Mail className="h-4 w-4 text-[#D4AF37]" />
                <span>Gmail</span>
              </a>
            </div>
          </div>

          {/* Right: Direct Studio Inquiry Form */}
          <div className="lg:col-span-5">
            <div className="h-full rounded-sm border border-[#D4AF37]/25 bg-[#121212] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                Direct Inquiry
              </p>
              <h3 className="mt-2 font-editorial text-3xl text-[#F4F0E8]">
                Request a Callback or Quote
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F4F0E8]/65">
                Have questions about PPF, ceramic packages, or bike care? Leave your
                message and our studio team will get back to you promptly.
              </p>

              {submittedRef ? (
                <div className="mt-8 rounded-sm border border-[#D4AF37]/35 bg-[#151515] p-6">
                  <div className="flex items-center gap-3 text-[#D4AF37]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                      Inquiry Received
                    </span>
                  </div>
                  <p className="mt-3 font-editorial text-2xl text-[#F4F0E8]">
                    Thank You for Reaching Out
                  </p>
                  <p className="mt-2 text-xs text-[#F4F0E8]/70">
                    Reference: <span className="font-mono text-[#D4AF37]">{submittedRef}</span>.
                    Avtar Singh or our studio desk will contact you during business hours ({STUDIO_INFO.hours}).
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="mt-5 rounded-sm border border-[#D4AF37]/40 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#080808] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A]"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9992763828"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#080808] px-4 py-3 text-sm text-[#F4F0E8] tabular-nums placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-vehicle"
                      className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A]"
                    >
                      Vehicle (Optional)
                    </label>
                    <input
                      id="contact-vehicle"
                      type="text"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      placeholder="e.g. Scorpio-N, Thar, Royal Enfield"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#080808] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we care for your car or bike?"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#080808] px-4 py-3 text-sm text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-sm border border-[#E31B23]/50 bg-[#B51220]/15 px-3.5 py-2.5 text-xs text-[#F4F0E8]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#D4AF37] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#C9A86A] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <span>Send Inquiry</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
