import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, MoveHorizontal, Shield, Sparkles } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/studioData';

interface PaintProtectionSectionProps {
  onRequestConsultation: () => void;
}

const PROTECTION_SYSTEMS = [
  {
    icon: Shield,
    title: 'Exterior & Interior Precut PPF',
    detail:
      'Full-body or partial Gloss & Matte exterior PPF plus plotter-cut Interior Precut PPF safeguarding piano-black consoles, touchscreens, and motorcycle tanks against chips and micro-scuffs.',
  },
  {
    icon: Sparkles,
    title: 'Ceramic & Graphene Coating',
    detail:
      'Chemically bonded surface protection delivering deep mirror gloss, intense hydrophobic water beading, and simplified maintenance washes.',
  },
  {
    icon: Layers,
    title: 'Precision Bay Installation',
    detail:
      'Every panel is thoroughly decontaminated, machine-polished, and inspected under high-CRI studio lighting prior to film or coating application.',
  },
];

export const PaintProtectionSection: React.FC<PaintProtectionSectionProps> = ({
  onRequestConsultation,
}) => {
  const [sliderPos, setSliderPos] = useState(54);

  return (
    <section
      id="protection"
      className="relative overflow-hidden bg-[#0A0A0A] py-24 sm:py-32"
    >
      {/* Full-Width Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-20">
        <img
          src={STUDIO_IMAGES.ppfCeramic}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080808] via-[#080808]/75 to-[#080808]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="gold-hairline mb-20" />

        {/* Editorial Header */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
              03 · Signature Paint Protection
            </p>
            <h2
              className="mt-4 font-display font-medium leading-[1.06] text-[#F4F0E8]"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}
            >
              Protection That Preserves.
              <span className="block text-[#D4AF37] mt-1">
                Finish That Impresses.
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-sm sm:text-base leading-[1.75] text-[#F4F0E8]/78">
              India’s highway grit, harsh sunlight, and daily wash friction gradually dull
              unprotected factory clearcoat. At Guru Nanak Arts Jakhal, precision-fitted PPF
              and ceramic coatings preserve your vehicle’s depth and gloss from day one.
            </p>
          </motion.div>
        </div>

        {/* Red & Gold Hairline Accent */}
        <div className="mt-10 flex items-center gap-3">
          <div className="h-[2px] w-14 bg-[#B51220]" />
          <div className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/60 to-transparent" />
        </div>

        {/* Main Showcase Split: Interactive Before/After Finish Comparison + Systems */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Interactive Paint Finish Before/After Slider */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-[#D4AF37]/30 bg-[#151515] select-none">
              {/* AFTER Layer (Full Mirror Gloss & Protection) */}
              <img
                src={STUDIO_IMAGES.paintCorrection}
                alt="After studio paint correction and protection: mirror-gloss black finish"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />

              {/* BEFORE Layer (Simulated Untreated Swirl & Oxidation Haze) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  src={STUDIO_IMAGES.paintCorrection}
                  alt="Before detailing: dulled, hazy untreated clearcoat appearance"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover brightness-[0.68] contrast-[0.76] saturate-[0.65] blur-[0.8px]"
                />
                {/* Subtle micro-haze wash texture overlay */}
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(125deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 6px)',
                  }}
                />
              </div>

              {/* Labels */}
              <div className="pointer-events-none absolute top-4 left-4 rounded-sm bg-[#080808]/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#F4F0E8]/75 border border-white/10">
                Before · Untreated Finish
              </div>
              <div className="pointer-events-none absolute top-4 right-4 rounded-sm bg-[#080808]/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D4AF37] border border-[#D4AF37]/40">
                After · Studio Protected
              </div>

              {/* Divider Line & Handle */}
              <div
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.8)]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37] bg-[#080808] text-[#D4AF37] shadow-lg">
                  <MoveHorizontal className="h-4 w-4" />
                </div>
              </div>

              {/* Accessible Interactive Range Control */}
              <input
                type="range"
                min={8}
                max={92}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Compare untreated finish versus studio protected finish"
                className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#F4F0E8]/55">
              <span>Drag slider to inspect studio correction &amp; protection clarity</span>
              <span className="tabular-nums text-[#C9A86A]">{sliderPos}% Split</span>
            </div>
          </div>

          {/* Right Column: Protection Architecture & Consultation CTA */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              {PROTECTION_SYSTEMS.map((sys) => {
                const Icon = sys.icon;
                return (
                  <div
                    key={sys.title}
                    className="rounded-sm border border-white/10 bg-[#151515]/90 p-5 sm:p-6 transition-colors hover:border-[#D4AF37]/40"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#D4AF37]/30 bg-[#080808] text-[#D4AF37]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-editorial text-xl sm:text-2xl text-[#F4F0E8]">
                          {sys.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#F4F0E8]/70">
                          {sys.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-sm border border-[#D4AF37]/30 bg-carbon-weave p-6">
              <p className="font-editorial text-xl text-[#F4F0E8]">
                Unsure between Full PPF, Partial PPF, or Ceramic Coating?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F4F0E8]/65">
                Schedule a complimentary paint inspection at our Jakhal Mandi studio with Avtar Singh.
              </p>
              <button
                type="button"
                onClick={onRequestConsultation}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#D4AF37] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808] transition-colors hover:bg-[#C9A86A] cursor-pointer"
              >
                <span>Schedule Paint Protection Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
