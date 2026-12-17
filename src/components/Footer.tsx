import React from 'react';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SERVICE_CATEGORIES, STUDIO_INFO } from '../data/studioData';
import { BrandEmblem } from './BrandEmblem';

export const Footer: React.FC = () => {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#060606] text-[#F4F0E8]">
      <div className="gold-hairline" />

      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <BrandEmblem sizeClass="w-16 h-16" />
              <div>
                <p className="font-editorial text-2xl font-semibold tracking-[0.04em] text-[#F4F0E8]">
                  Guru Nanak Arts Jakhal
                </p>
                <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A]">
                  Detailing Studio
                </p>
              </div>
            </div>

            <div className="mt-6 h-px w-20 bg-gradient-to-r from-[#D4AF37] to-[#B51220]" />

            <p className="mt-5 font-display text-lg tracking-wide text-[#F4F0E8]/90">
              Engineered by Detail.
              <span className="block text-[#D4AF37]">Defined by Perfection.</span>
            </p>

            <p className="mt-4 text-xs leading-relaxed text-[#F4F0E8]/60">
              Owner: {STUDIO_INFO.owner} · Dedicated automotive detailing, PPF, ceramic,
              graphene, and motorcycle care studio in Jakhal Mandi, Haryana.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="sm:col-span-6 lg:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F0E8]/70">
              {[
                { label: 'Home', href: '#home' },
                { label: 'About Studio', href: '#about' },
                { label: 'Services', href: '#services' },
                { label: 'Paint Protection', href: '#protection' },
                { label: 'Gallery', href: '#gallery' },
                { label: 'Book Slot', href: '#booking' },
                { label: 'Contact', href: '#contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className="transition-colors hover:text-[#D4AF37]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="sm:col-span-6 lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Studio Disciplines
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F0E8]/70">
              {SERVICE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo('#services');
                    }}
                    className="transition-colors hover:text-[#D4AF37]"
                  >
                    {cat.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Studio Desk
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#F4F0E8]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a
                  href={STUDIO_INFO.appleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-relaxed hover:text-[#D4AF37] transition-colors"
                >
                  {STUDIO_INFO.address}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${STUDIO_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span className="tabular-nums">{STUDIO_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${STUDIO_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span>WhatsApp Studio Desk</span>
                </a>
              </li>
              <li>
                <a
                  href={STUDIO_INFO.instagramDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                >
                  <Instagram className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span>Book on Instagram (@{STUDIO_INFO.instagramHandle})</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${STUDIO_INFO.studioEmail}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#D4AF37] transition-colors"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span>{STUDIO_INFO.studioEmail}</span>
                </a>
              </li>
            </ul>

            <p className="mt-5 text-xs uppercase tracking-[0.16em] text-[#C9A86A]">
              Hours · {STUDIO_INFO.hours}
            </p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#F4F0E8]/50 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Guru Nanak Arts Jakhal — Detailing Studio. All rights reserved.
          </p>
          <p>Jakhal Mandi, Haryana, India</p>
        </div>
      </div>
    </footer>
  );
};
