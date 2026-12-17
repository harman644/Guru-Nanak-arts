import React, { useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const StudioMapInner: React.FC = () => {
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-[340px] w-full flex-col items-center justify-center rounded-sm border border-white/10 bg-[#151515] p-6 text-center">
        <MapPin className="h-7 w-7 text-[#D4AF37]" />
        <p className="mt-3 font-editorial text-2xl text-[#F4F0E8]">
          {STUDIO_INFO.brandName}
        </p>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#F4F0E8]/70">
          {STUDIO_INFO.address}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a
            href={STUDIO_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#C9A86A]"
          >
            <span>Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={STUDIO_INFO.appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
          >
            <span>Apple Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[340px] w-full overflow-hidden rounded-sm border border-[#D4AF37]/30 bg-[#151515]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={STUDIO_INFO.coordinates}
        defaultZoom={16}
        gestureHandling="cooperative"
        disableDefaultUI={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={STUDIO_INFO.coordinates}
          onClick={() => setInfoOpen(true)}
          title="Guru Nanak Arts Jakhal — Detailing Studio"
        >
          <Pin
            background="#D4AF37"
            borderColor="#080808"
            glyphColor="#080808"
            scale={1.15}
          />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-[#080808]">
              <p className="font-semibold text-xs uppercase tracking-wide">
                Guru Nanak Arts Jakhal
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-700">
                Jakhal-Moonak Road, Near Vishkarma Mandir, Jakhal Mandi 125133
              </p>
              <p className="mt-1 text-[11px] font-medium text-neutral-900">
                Open: {STUDIO_INFO.hours}
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export const StudioMap: React.FC = () => {
  if (!MAPS_API_KEY) {
    return (
      <div className="flex h-[340px] w-full flex-col items-center justify-center rounded-sm border border-white/10 bg-[#151515] p-6 text-center">
        <MapPin className="h-7 w-7 text-[#D4AF37]" />
        <p className="mt-3 font-editorial text-2xl text-[#F4F0E8]">
          {STUDIO_INFO.brandName}
        </p>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#F4F0E8]/70">
          {STUDIO_INFO.address}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a
            href={STUDIO_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#C9A86A]"
          >
            <span>Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={STUDIO_INFO.appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
          >
            <span>Apple Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker']}
      language="en"
      region="IN"
    >
      <StudioMapInner />
    </APIProvider>
  );
};
