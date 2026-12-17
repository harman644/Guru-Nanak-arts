import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BrandEmblem } from './BrandEmblem';

export const LoadingScreen: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 950);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <BrandEmblem sizeClass="w-28 h-28 sm:w-32 sm:h-32" priority />
            <div className="mt-6 h-px w-36 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
            <p className="mt-4 font-editorial text-xl sm:text-2xl tracking-[0.22em] text-[#F4F0E8] uppercase">
              Guru Nanak Arts Jakhal
            </p>
            <p className="mt-1.5 text-xs tracking-[0.34em] text-[#C9A86A] uppercase">
              Detailing Studio
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
