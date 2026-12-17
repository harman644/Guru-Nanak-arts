import React from 'react';
import { motion } from 'framer-motion';
import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';
import { BrandEmblem } from './BrandEmblem';

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#080808] py-24 sm:py-32"
    >
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Asymmetrical Editorial Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
                01 · The Detailing Studio
              </p>

              <h2 className="mt-5 font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.08] text-[#F4F0E8]">
                More Than Detailing.
                <span className="block italic text-[#D4AF37] mt-1">
                  It’s Automotive Art.
                </span>
              </h2>

              <div className="mt-6 h-px w-20 bg-gradient-to-r from-[#D4AF37] to-[#B51220]" />

              <p className="mt-7 text-base leading-[1.8] text-[#F4F0E8]/78">
                At Guru Nanak Arts Jakhal, we believe every vehicle deserves exceptional care.
                Our detailing studio combines professional techniques, precision craftsmanship,
                and premium products to enhance, protect, and preserve the beauty of your vehicle.
              </p>

              <p className="mt-5 text-base leading-[1.8] text-[#F4F0E8]/68">
                Led by <span className="text-[#F4F0E8] font-medium">{STUDIO_INFO.owner}</span> in
                Jakhal Mandi, every car and motorcycle receives unhurried studio attention—from
                controlled wash decontamination to multi-stage paint correction, Paint Protection
                Film, and ceramic surface architecture.
              </p>
            </div>

            {/* Brand Statement Panel with Subtle All-Around Gold Hairline Border */}
            <div className="mt-10 rounded-sm border border-[#D4AF37]/25 bg-carbon-weave p-6 sm:p-7">
              <div className="flex items-center gap-4">
                <BrandEmblem sizeClass="w-14 h-14" />
                <div>
                  <p className="font-editorial text-xl sm:text-2xl text-[#F4F0E8] leading-snug">
                    Precision Is Our Passion.
                  </p>
                  <p className="font-editorial italic text-xl sm:text-2xl text-[#D4AF37] leading-snug">
                    Perfection Is Our Standard.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-xs tracking-[0.12em] text-[#F4F0E8]/60">
                <span>Cars & Motorcycles</span>
                <span aria-hidden="true">·</span>
                <span>PPF, Ceramic & Graphene</span>
                <span aria-hidden="true">·</span>
                <span>Jakhal Mandi, Haryana</span>
              </div>
            </div>
          </motion.div>

          {/* Asymmetrical Imagery Right Column */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-12 lg:col-span-7"
          >
            <div className="relative overflow-hidden rounded-sm border border-[#D4AF37]/25 bg-[#151515] sm:col-span-8 min-h-[340px] lg:min-h-[500px]">
              <img
                src={STUDIO_IMAGES.studioCraft}
                alt="Precision rotary machine polishing inside Guru Nanak Arts Jakhal detailing studio"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                  Craftsmanship in Motion
                </p>
                <p className="mt-1 font-editorial text-xl text-[#F4F0E8]">
                  Multi-Stage Paint Correction & Surface Clarity
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-6 sm:col-span-4">
              <div className="relative flex-1 overflow-hidden rounded-sm border border-white/10 bg-[#151515] min-h-[220px]">
                <img
                  src={STUDIO_IMAGES.paintCorrection}
                  alt="Mirror gloss paint reflection after precision detailing"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-editorial text-lg text-[#F4F0E8]">
                    Swirl-Free Inspection Bay
                  </p>
                </div>
              </div>

              <div className="rounded-sm border border-[#D4AF37]/20 bg-[#151515] p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                  Studio Address
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F0E8]/80">
                  {STUDIO_INFO.address}
                </p>
                <div className="mt-4 h-px w-full bg-white/10" />
                <p className="mt-4 text-xs tracking-[0.14em] text-[#D4AF37] uppercase">
                  Open Daily · {STUDIO_INFO.hours}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
