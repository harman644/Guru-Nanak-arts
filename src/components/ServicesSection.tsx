import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Instagram, MessageCircle, X } from 'lucide-react';
import { SERVICE_CATEGORIES, SERVICES, STUDIO_INFO } from '../data/studioData';
import type { ServiceCategoryId, ServiceOffering } from '../types';

interface ServicesSectionProps {
  onSelectServiceForBooking: (service: ServiceOffering) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectServiceForBooking,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategoryId>('all');
  const [selectedDetail, setSelectedDetail] = useState<ServiceOffering | null>(null);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES;
    return SERVICES.filter((s) => s.categoryId === activeCategory);
  }, [activeCategory]);

  const activeCategorySummary = useMemo(() => {
    if (activeCategory === 'all') {
      return 'Complete automotive care across cars, SUVs, and motorcycles—engineered with studio-grade chemistry and unhurried hand craftsmanship.';
    }
    return SERVICE_CATEGORIES.find((c) => c.id === activeCategory)?.summary ?? '';
  }, [activeCategory]);

  return (
    <section
      id="services"
      className="relative bg-[#080808] py-24 sm:py-32"
    >
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
              02 · Studio Capabilities
            </p>
            <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#F4F0E8]">
              Comprehensive Automotive
              <span className="block italic text-[#D4AF37]">Detailing & Protection</span>
            </h2>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#F4F0E8]/70">
            {activeCategorySummary}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter detailing services by discipline"
          className="mt-10 flex flex-wrap items-center gap-2 border-y border-white/10 py-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#D4AF37] text-[#080808]'
                : 'bg-[#151515] text-[#F4F0E8]/75 hover:text-[#D4AF37] border border-white/10'
            }`}
          >
            All Services
          </button>

          {SERVICE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                activeCategory === category.id
                  ? 'bg-[#D4AF37] text-[#080808]'
                  : 'bg-[#151515] text-[#F4F0E8]/75 hover:text-[#D4AF37] border border-white/10'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Service Grid */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service, idx) => (
            <motion.article
              key={service.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col overflow-hidden rounded-sm border border-white/10 bg-[#151515] transition-colors duration-300 hover:border-[#D4AF37]/45"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D0D0D]">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-[#151515]/15 to-transparent" />
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  {/* Clean Unboxed Metadata */}
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    <span>{service.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{service.vehicleType === 'Both' ? 'Car & Bike' : service.vehicleType}</span>
                  </div>

                  <h3 className="mt-3 font-editorial text-2xl sm:text-[1.65rem] font-medium leading-snug text-[#F4F0E8] group-hover:text-[#D4AF37] transition-colors">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-[1.7] text-[#F4F0E8]/70">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                    {service.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs text-[#F4F0E8]/80">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {service.processSteps && service.processSteps.length > 0 && (
                    <div className="mt-4 rounded-sm border border-[#D4AF37]/25 bg-[#0B0B0B] p-3.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                        5-Step Studio Processing
                      </p>
                      <ol className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[#F4F0E8]/75">
                        {service.processSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => onSelectServiceForBooking(service)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#D4AF37] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#080808] whitespace-nowrap transition-colors hover:bg-[#C9A86A] cursor-pointer"
                  >
                    <span>Book Service</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDetail(service)}
                    className="inline-flex items-center justify-center rounded-sm border border-[#D4AF37]/35 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F4F0E8] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
                  >
                    Learn More
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {selectedDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDetail(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-modal-title"
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#D4AF37]/35 bg-[#121212] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                aria-label="Close service details"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080808]/80 text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#080808]">
                <img
                  src={selectedDetail.image}
                  alt={selectedDetail.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/25 to-transparent" />
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                  {selectedDetail.categoryLabel} · {selectedDetail.vehicleType === 'Both' ? 'Cars & Motorcycles' : `${selectedDetail.vehicleType} Studio Care`}
                </p>

                <h3
                  id="service-modal-title"
                  className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#F4F0E8]"
                >
                  {selectedDetail.title}
                </h3>

                <p className="mt-4 text-sm sm:text-base leading-[1.75] text-[#F4F0E8]/78">
                  {selectedDetail.description}
                </p>

                <div className="mt-6 rounded-sm border border-white/10 bg-[#151515] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                    Included Studio Scope
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {selectedDetail.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-[#F4F0E8]/85">
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedDetail.processSteps && selectedDetail.processSteps.length > 0 && (
                  <div className="mt-4 rounded-sm border border-[#D4AF37]/30 bg-[#0A0A0A] p-5">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                      Studio Processing Workflow
                    </p>
                    <ol className="mt-3 space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#F4F0E8]/80">
                      {selectedDetail.processSteps.map((step) => (
                        <li key={step} className="border-b border-white/5 pb-2 last:border-b-0 last:pb-0">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <p className="mt-5 text-xs leading-relaxed text-[#F4F0E8]/55">
                  Studio inspection and bespoke package quote are tailored after examining your vehicle’s
                  paintwork and dimensions at Guru Nanak Arts Jakhal.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = selectedDetail;
                      setSelectedDetail(null);
                      onSelectServiceForBooking(chosen);
                    }}
                    className="flex-1 inline-flex items-center justify-center rounded-sm bg-[#D4AF37] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#C9A86A] cursor-pointer"
                  >
                    Book This Service
                  </button>

                  <a
                    href={`https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(
                      `Hello Guru Nanak Arts Jakhal, I would like to inquire about ${selectedDetail.title}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#D4AF37]/40 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={STUDIO_INFO.instagramDmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#D4AF37]/40 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <Instagram className="h-4 w-4 text-[#D4AF37]" />
                    <span>Book on Insta</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
