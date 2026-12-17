import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

interface ResolvedLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
}

const StudioMapInner: React.FC = () => {
  const status = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const lastQueriedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!placesLib) return;
    const queryKey = 'Vishkarma Mandir, Jakhal Mandi, Haryana, India';
    if (lastQueriedRef.current === queryKey) return;
    lastQueriedRef.current = queryKey;

    let cancelled = false;
    type PlaceSearchResult = {
      places?: Array<{
        location?: { lat: () => number; lng: () => number };
        formattedAddress?: string | null;
      }>;
    };

    (placesLib.Place.searchByText({
      textQuery: queryKey,
      fields: ['displayName', 'location', 'formattedAddress'],
      maxResultCount: 1,
    }) as Promise<PlaceSearchResult>)
      .then(async (response: PlaceSearchResult) => {
        if (cancelled) return;
        const first = response.places?.[0];
        if (first?.location) {
          setResolved({
            lat: first.location.lat(),
            lng: first.location.lng(),
            formattedAddress: first.formattedAddress || STUDIO_INFO.address,
          });
          return;
        }
        // Fallback broader town query via Places API (New)
        const townRes = (await placesLib.Place.searchByText({
          textQuery: 'Jakhal Mandi, Haryana, India',
          fields: ['displayName', 'location', 'formattedAddress'],
          maxResultCount: 1,
        })) as PlaceSearchResult;
        if (cancelled) return;
        const townPlace = townRes.places?.[0];
        if (townPlace?.location) {
          setResolved({
            lat: townPlace.location.lat(),
            lng: townPlace.location.lng(),
            formattedAddress: townPlace.formattedAddress || STUDIO_INFO.address,
          });
        } else {
          setLookupError('Location preview unavailable right now.');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLookupError('Map location service unavailable right now.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE || lookupError) {
    return (
      <div className="flex h-[340px] w-full flex-col items-center justify-center rounded-sm border border-white/10 bg-[#151515] p-6 text-center">
        <MapPin className="h-7 w-7 text-[#D4AF37]" />
        <p className="mt-3 font-editorial text-2xl text-[#F4F0E8]">
          {STUDIO_INFO.brandName}
        </p>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#F4F0E8]/70">
          {STUDIO_INFO.address}
        </p>
        <a
          href={STUDIO_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#C9A86A]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className="flex h-[340px] w-full items-center justify-center rounded-sm border border-white/10 bg-[#151515]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
          Loading Jakhal Mandi Studio Map...
        </p>
      </div>
    );
  }

  return (
    <div className="h-[340px] w-full overflow-hidden rounded-sm border border-[#D4AF37]/30 bg-[#151515]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: resolved.lat, lng: resolved.lng }}
        defaultZoom={15}
        gestureHandling="cooperative"
        disableDefaultUI={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={{ lat: resolved.lat, lng: resolved.lng }}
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
            maxWidth={240}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-[#080808]">
              <p className="font-semibold text-xs uppercase tracking-wide">
                Guru Nanak Arts Jakhal
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-700">
                Near Vishkarma Mandir, Jakhal Mandi, Haryana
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
        <a
          href={STUDIO_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#C9A86A]"
        >
          <span>Get Directions</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker', 'places']}
      language="en"
      region="IN"
    >
      <StudioMapInner />
    </APIProvider>
  );
};
