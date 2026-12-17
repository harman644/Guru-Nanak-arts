import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';

export const FloatingWhatsApp: React.FC = () => {
  return (
    <motion.a
      href={`https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(
        'Hello Guru Nanak Arts Jakhal, I would like to inquire about detailing for my vehicle.'
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Guru Nanak Arts Jakhal on WhatsApp"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/65 bg-[#080808]/95 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F0E8] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D4AF37] text-[#080808]">
        <MessageCircle className="h-4 w-4" />
      </span>
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Studio</span>
    </motion.a>
  );
};
