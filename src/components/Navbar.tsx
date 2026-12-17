import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About Studio', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Paint Protection', href: '#protection' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  onBookClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onBookClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/20 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
            : 'bg-gradient-to-b from-[#080808]/85 via-[#080808]/45 to-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Single-line Brand Title with original GN emblem */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#home');
            }}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
          >
            <BrandEmblem sizeClass="w-10 h-10 sm:w-11 sm:h-11" priority />
            <span className="font-editorial text-lg sm:text-xl font-semibold tracking-[0.06em] text-[#F4F0E8] whitespace-nowrap shrink-0">
              Guru Nanak Arts
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] text-[#F4F0E8]/85"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#D4AF37] focus-visible:outline-none focus-visible:text-[#D4AF37]"
              >
                {item.label}
                <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBookClick}
              className="hidden sm:inline-flex items-center justify-center rounded-sm border border-[#D4AF37]/80 bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#C9A86A] hover:shadow-[0_0_24px_rgba(212,175,55,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F0E8] cursor-pointer"
            >
              Book Your Slot
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-sm border border-[#D4AF37]/30 bg-[#151515]/80 text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#080808]/98 backdrop-blur-xl pt-24 pb-10 px-6 lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-white/10 border-y border-white/10">
              {NAV_ITEMS.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className="flex items-center justify-between py-4 font-editorial text-2xl text-[#F4F0E8] transition-colors hover:text-[#D4AF37]"
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-sans tracking-[0.2em] text-[#C9A86A]">
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </nav>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookClick();
                }}
                className="w-full rounded-sm bg-[#D4AF37] py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#080808] transition-colors hover:bg-[#C9A86A] cursor-pointer"
              >
                Book Your Slot
              </button>
              <p className="text-center text-xs tracking-[0.12em] text-[#F4F0E8]/60">
                Near Vishkarma Mandir, Jakhal Mandi · 9:00 AM – 5:00 PM
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
