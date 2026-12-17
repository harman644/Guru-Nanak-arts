import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GALLERY_ITEMS, STUDIO_INFO } from '../data/studioData';
import type { GalleryItem } from '../types';

type GalleryFilter = 'All' | GalleryItem['category'];

const FILTERS: GalleryFilter[] = [
  'All',
  'Car Detailing',
  'PPF & Ceramic',
  'Interior Craft',
  'Bike Care',
];

interface GallerySectionProps {
  onBookFromGallery: (vehicleLabel: string) => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  onBookFromGallery,
}) => {
  const [filter, setFilter] = useState<GalleryFilter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (filter === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  const activeItem = lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % visibleItems.length
    );
  }, [visibleItems.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
    );
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleNext, handlePrev]);

  return (
    <section id="gallery" className="relative bg-[#080808] py-24 sm:py-32">
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
              04 · Studio Portfolio
            </p>
            <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#F4F0E8]">
              Craftsmanship Under
              <span className="block italic text-[#D4AF37]">Studio Inspection</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFilter(cat);
                  setLightboxIndex(null);
                }}
                className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filter === cat
                    ? 'bg-[#D4AF37] text-[#080808]'
                    : 'border border-white/10 bg-[#151515] text-[#F4F0E8]/75 hover:text-[#D4AF37]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Editorial Masonry Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
          {visibleItems.map((item, idx) => {
            const spanClass =
              item.aspect === 'wide'
                ? 'md:col-span-7 aspect-[16/10]'
                : item.aspect === 'tall'
                ? 'md:col-span-5 aspect-[4/3]'
                : 'md:col-span-5 aspect-[4/3]';
            // Alternate balanced rows cleanly across 12 cols
            const rowSpan =
              visibleItems.length >= 4
                ? idx % 4 === 0
                  ? 'md:col-span-7 aspect-[16/10]'
                  : idx % 4 === 1
                  ? 'md:col-span-5 aspect-[16/10]'
                  : idx % 4 === 2
                  ? 'md:col-span-5 aspect-[16/10]'
                  : 'md:col-span-7 aspect-[16/10]'
                : spanClass;

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`group relative overflow-hidden rounded-sm border border-white/10 bg-[#151515] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${rowSpan}`}
              >
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.vehicle}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

                <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#080808]/75 text-[#F4F0E8] opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4 text-[#D4AF37]" />
                </div>

                <div className="absolute bottom-5 left-5 right-5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    {item.category} · {item.vehicle}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl text-[#F4F0E8] group-hover:text-[#D4AF37] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#F4F0E8]/70 line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Instagram Showcase Link */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-sm border border-[#D4AF37]/25 bg-[#151515] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
              Live Studio Feed · Instagram
            </p>
            <p className="mt-1 text-sm text-[#F4F0E8]/80">
              Follow <span className="font-medium text-[#F4F0E8]">@{STUDIO_INFO.instagramHandle}</span> for daily PPF installs, ceramic reveals, and Jakhal Mandi builds.
            </p>
          </div>
          <a
            href={STUDIO_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#D4AF37] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D4AF37] hover:text-[#080808]"
          >
            <span>View @{STUDIO_INFO.instagramHandle}</span>
          </a>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/96 backdrop-blur-xl p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-6xl items-center justify-between"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A] tabular-nums">
                {lightboxIndex + 1} / {visibleItems.length} · {activeItem.category}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative mx-auto my-4 flex max-h-[70vh] w-full max-w-6xl items-center justify-center"
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous portfolio image"
                className="absolute left-2 sm:left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#080808]/80 text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full rounded-sm border border-[#D4AF37]/25 object-contain"
              />

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next portfolio image"
                className="absolute right-2 sm:right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#080808]/80 text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-editorial text-2xl text-[#F4F0E8]">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-sm text-[#F4F0E8]/70">{activeItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const vehicle = activeItem.category === 'Bike Care' ? 'Bike' : 'Car';
                  setLightboxIndex(null);
                  onBookFromGallery(vehicle);
                }}
                className="rounded-sm bg-[#D4AF37] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808] whitespace-nowrap shrink-0 transition-colors hover:bg-[#C9A86A] cursor-pointer"
              >
                Book Similar Treatment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
