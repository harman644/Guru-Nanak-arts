import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ChevronDown } from 'lucide-react';
import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';

interface HeroSectionProps {
  onExploreServices: () => void;
  onBookDetailing: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreServices,
  onBookDetailing,
}) => {
  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#080808] pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Background Cinematic SUV Studio Photography with Subtle Slow Zoom */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#080808]">
        <motion.img
          src={STUDIO_IMAGES.heroSuv}
          alt="Obsidian black luxury SUV inside Guru Nanak Arts Jakhal detailing studio"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.07, opacity: 0.85 }}
          animate={{ scale: 1.0, opacity: 1 }}
          transition={{ duration: 10, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full object-cover object-center"
        />
        {/* Measured contrast scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/72 to-[#080808]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/65" />
        {/* Subtle deep crimson rim accent */}
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#B51220]/15 blur-[130px]" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {/* Editorial Studio Descriptor */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 text-xs tracking-[0.22em] text-[#C9A86A] uppercase"
            >
              <span>Guru Nanak Arts Jakhal</span>
              <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
              <span>Detailing Studio</span>
              <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
              <span>Jakhal Mandi, Haryana</span>
            </motion.div>

            {/* Gold Decorative Rule */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 h-px w-24 origin-left bg-gradient-to-r from-[#D4AF37] via-[#C9A86A] to-transparent"
            />

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-display font-medium tracking-[-0.015em] text-[#F4F0E8] leading-[1.06]"
              style={{ fontSize: 'clamp(2.35rem, 5vw, 4.35rem)' }}
            >
              Artistry in Detail.
              <span className="block text-[#D4AF37] mt-1">
                Perfection in Every Finish.
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-2xl text-base sm:text-lg leading-[1.7] text-[#F4F0E8]/80"
            >
              Premium automotive detailing, advanced paint protection, and exceptional care
              for every car and motorcycle.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onBookDetailing}
                className="inline-flex items-center gap-2.5 rounded-sm bg-[#D4AF37] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#080808] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#C9A86A] hover:shadow-[0_0_28px_rgba(212,175,55,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F0E8] cursor-pointer"
              >
                <span>Book Your Detailing</span>
                <ArrowDownRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onExploreServices}
                className="inline-flex items-center gap-2.5 rounded-sm border border-[#D4AF37]/50 bg-[#151515]/60 backdrop-blur-sm px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F0E8] whitespace-nowrap shrink-0 transition-all duration-200 hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] cursor-pointer"
              >
                <span>Explore Our Services</span>
              </button>
            </motion.div>
          </div>

          {/* Secondary Premium Brand Statement */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 lg:text-right"
          >
            <div className="inline-block border-t border-[#D4AF37]/35 pt-5 lg:border-t-0 lg:pt-0">
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#F4F0E8]/95 leading-snug">
                Your Vehicle.
                <span className="block text-[#C9A86A]">Our Masterpiece.</span>
              </p>
              <p className="mt-3 text-xs tracking-[0.16em] text-[#F4F0E8]/55 uppercase">
                Studio Hours · {STUDIO_INFO.hours}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Elegant Scroll Indicator */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
        }}
        aria-label="Scroll to About Studio"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 transition-colors hover:text-[#D4AF37]"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </a>
    </section>
  );
};
