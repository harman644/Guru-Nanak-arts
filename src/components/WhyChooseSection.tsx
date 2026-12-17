import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { STUDIO_FAQS, STUDIO_PILLARS } from '../data/studioData';

export const WhyChooseSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="relative bg-[#0B0B0B] py-24 sm:py-32">
      <div className="gold-hairline mx-auto max-w-[1400px]" />

      <div className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.24em] text-[#C9A86A]">
            05 · The Studio Standard
          </p>
          <h2 className="mt-4 font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#F4F0E8]">
            Crafted With Precision.
            <span className="block italic text-[#D4AF37]">
              Finished With Perfection.
            </span>
          </h2>
        </div>

        {/* 6 Pillars Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STUDIO_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between rounded-sm border border-white/10 bg-carbon-weave p-7 transition-colors duration-300 hover:border-[#D4AF37]/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-2xl text-[#D4AF37] tabular-nums">
                    {pillar.number}.
                  </span>
                  <div className="h-px w-12 bg-[#D4AF37]/35" />
                </div>
                <h3 className="mt-5 font-editorial text-2xl text-[#F4F0E8]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.75] text-[#F4F0E8]/70">
                  {pillar.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Studio Frequently Asked Questions */}
        <div className="mt-20 grid grid-cols-1 gap-10 border-t border-white/10 pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
              Client Guidance
            </p>
            <h3 className="mt-3 font-editorial text-3xl sm:text-4xl text-[#F4F0E8]">
              Frequently Asked Questions
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#F4F0E8]/68">
              Clear answers on Paint Protection Film, ceramic and graphene coatings, and booking
              your slot in Jakhal Mandi.
            </p>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
            {STUDIO_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#D4AF37] cursor-pointer"
                  >
                    <span className="font-editorial text-xl sm:text-2xl text-[#F4F0E8]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#D4AF37] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-[1.75] text-[#F4F0E8]/72">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
