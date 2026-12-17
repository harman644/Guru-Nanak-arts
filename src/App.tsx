import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AboutSection } from './components/AboutSection';
import { BookingSection } from './components/BookingSection';
import { ContactSection } from './components/ContactSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { PaintProtectionSection } from './components/PaintProtectionSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { SERVICES } from './data/studioData';
import type { ServiceOffering } from './types';

export default function App() {
  const [preselectedServiceId, setPreselectedServiceId] = useState<string>(SERVICES[0].id);
  const [preselectedVehicleType, setPreselectedVehicleType] = useState<'Car' | 'Bike'>('Car');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const scrollToSection = useCallback((selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectServiceForBooking = useCallback(
    (service: ServiceOffering) => {
      setPreselectedServiceId(service.id);
      if (service.vehicleType === 'Bike') {
        setPreselectedVehicleType('Bike');
      } else if (service.vehicleType === 'Car') {
        setPreselectedVehicleType('Car');
      }
      scrollToSection('#booking');
    },
    [scrollToSection]
  );

  const handleRequestProtectionConsultation = useCallback(() => {
    setPreselectedServiceId('ppf-full-body');
    setPreselectedVehicleType('Car');
    scrollToSection('#booking');
  }, [scrollToSection]);

  const handleBookFromGallery = useCallback(
    (vehicleLabel: string) => {
      if (vehicleLabel === 'Bike') {
        setPreselectedVehicleType('Bike');
        setPreselectedServiceId('bike-detailing-studio');
      } else {
        setPreselectedVehicleType('Car');
        setPreselectedServiceId('car-detailing-full');
      }
      scrollToSection('#booking');
    },
    [scrollToSection]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080808] text-[#F4F0E8]">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60] shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <LoadingScreen />
        <Navbar onBookClick={() => scrollToSection('#booking')} />

        <main>
          <HeroSection
            onExploreServices={() => scrollToSection('#services')}
            onBookDetailing={() => scrollToSection('#booking')}
          />
          <AboutSection />
          <ServicesSection onSelectServiceForBooking={handleSelectServiceForBooking} />
          <PaintProtectionSection
            onRequestConsultation={handleRequestProtectionConsultation}
          />
          <GallerySection onBookFromGallery={handleBookFromGallery} />
          <WhyChooseSection />
          <BookingSection
            preselectedServiceId={preselectedServiceId}
            preselectedVehicleType={preselectedVehicleType}
          />
          <ContactSection />
        </main>

        <Footer />
        <FloatingWhatsApp />
      </div>
    </MotionConfig>
  );
}
