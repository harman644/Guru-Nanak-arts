import React from 'react';
import { STUDIO_INFO } from '../data/studioData';

interface BrandEmblemProps {
  sizeClass?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Renders the original circular Guru Nanak Arts Jakhal emblem from the supplied
 * studio asset without distortion, redrawing, or altering the mark.
 */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({
  sizeClass = 'w-12 h-12',
  className = '',
  priority = false,
}) => {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#080808] ring-1 ring-[#D4AF37]/45 shadow-[0_0_24px_rgba(212,175,55,0.16)] ${sizeClass} ${className}`}
    >
      <img
        src={STUDIO_INFO.logoSrc}
        alt="Guru Nanak Arts Jakhal Detailing Studio emblem"
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        className="pointer-events-none select-none max-w-none absolute left-1/2 top-1/2"
        style={{
          width: '151%',
          height: 'auto',
          transform: 'translate(-50%, -45.0%)',
        }}
      />
    </div>
  );
};
