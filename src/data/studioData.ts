import type { GalleryItem, ServiceCategoryId, ServiceOffering } from '../types';

export const STUDIO_INFO = {
  brandName: 'Guru Nanak Arts Jakhal',
  subtitle: 'Detailing Studio',
  owner: 'Avtar Singh',
  phoneDisplay: '+91 99927 63828',
  phoneRaw: '9992763828',
  whatsappNumber: '919992763828',
  hours: '9:00 AM – 8:00 PM',
  address: 'Guru Nanak Arts Shop, Jakhal-Moonak Road, Near Vishkarma Mandir, Jakhal Mandi, Haryana 125133, India',
  shortAddress: 'Near Vishkarma Mandir, Jakhal Mandi, Haryana',
  instagramHandle: 'gn_arts_jakhal',
  instagramUrl: 'https://www.instagram.com/gn_arts_jakhal/',
  instagramDmUrl: 'https://ig.me/m/gn_arts_jakhal',
  studioEmail: 'avtarkoure99927@gmail.com',
  appleMapsUrl: 'https://maps.apple/p/Jc.pB._q3XCRAG',
  coordinates: { lat: 29.804557, lng: 75.829278 },
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=29.804557,75.829278',
  logoSrc: '/assets/aistudio/IMG_2785_c587359f.png',
};

export const STUDIO_IMAGES = {
  heroSuv: '/src/assets/images/hero_luxury_suv_1797489974741.jpg',
  studioCraft: '/src/assets/images/studio_craftsmanship_about_1797489976291.jpg',
  ppfCeramic: '/src/assets/images/ppf_ceramic_protection_1797489976711.jpg',
  interiorLeather: '/src/assets/images/interior_leather_care_1797489975808.jpg',
  superbike: '/src/assets/images/superbike_detailing_1797489978002.jpg',
  paintCorrection: '/src/assets/images/paint_correction_mirror_1797489977830.jpg',
};

export const SERVICE_CATEGORIES: { id: ServiceCategoryId; label: string; summary: string }[] = [
  {
    id: 'car-detailing',
    label: 'Car Detailing',
    summary: 'Comprehensive interior, exterior, leather, and paint refinement tailored to every body style.',
  },
  {
    id: 'ppf',
    label: 'Paint Protection Film',
    summary: 'Precision-cut gloss, matte, and transparent PPF engineered to defend factory paintwork.',
  },
  {
    id: 'ceramic',
    label: 'Ceramic Coating',
    summary: 'Deep liquid-glass gloss and hydrophobic defense engineered for multi-year surface preservation.',
  },
  {
    id: 'graphene',
    label: 'Graphene Coating',
    summary: 'Next-generation carbon-matrix surface armor for elevated gloss and environmental resilience.',
  },
  {
    id: 'bike-detailing',
    label: 'Bike Detailing',
    summary: 'Bespoke motorcycle detailing, PPF, and ceramic protection crafted for cruisers and superbikes.',
  },
  {
    id: 'customization',
    label: 'Customization & Care',
    summary: 'Scratch correction, paint restoration, interior protection, and bespoke cosmetic enhancements.',
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    id: 'car-detailing-full',
    categoryId: 'car-detailing',
    categoryLabel: 'Car Detailing',
    title: 'Full Vehicle Detailing & Paint Enhancement',
    subtitle: 'Exterior Detailing · Interior Detailing · Paint Enhancement',
    description:
      'Complete inside-out studio restoration uniting multi-stage exterior decontamination, swirl-reducing paint enhancement, and deep cabin rejuvenation.',
    highlights: [
      'Exterior Detailing & Premium Car Cleaning',
      'Full Vehicle Detailing & Paint Enhancement',
      'Deep Interior Cleaning & Leather Care',
      'Dashboard, Console & Trim Detailing',
    ],
    vehicleType: 'Car',
    image: STUDIO_IMAGES.heroSuv,
    imageAlt: 'Obsidian black luxury SUV after full studio detailing at Guru Nanak Arts Jakhal',
  },
  {
    id: 'car-interior-bespoke',
    categoryId: 'car-detailing',
    categoryLabel: 'Car Detailing',
    title: 'Deep Interior, Leather & Trim Detailing',
    subtitle: 'Deep Interior Cleaning · Leather Care · Dashboard & Trim',
    description:
      'Delicate pH-balanced conditioning for fine leather upholstery, precision steam sanitization, and satin matte dressing across dashboards and interior trims.',
    highlights: [
      'Deep Interior Cleaning & Cabin Sanitization',
      'Fine Leather Conditioning & Care',
      'Dashboard, Switchgear & Trim Detailing',
      'Odor Neutralization & Carpet Extraction',
    ],
    vehicleType: 'Car',
    image: STUDIO_IMAGES.interiorLeather,
    imageAlt: 'Hand-conditioned black leather cockpit and dashboard trim detailing',
  },
  {
    id: 'car-exterior-cleaning',
    categoryId: 'car-detailing',
    categoryLabel: 'Car Detailing',
    title: 'Exterior Detailing & Premium Car Cleaning',
    subtitle: 'Decontamination Wash · Wheel & Arch Care · Gloss Finish',
    description:
      'Safe two-bucket snow-foam wash, iron fallout decontamination, alloy wheel & caliper detailing, and crisp optical clarity across glass and brightwork.',
    highlights: [
      'pH-Neutral Snow Foam & Safe Wash',
      'Iron & Tar Paint Decontamination',
      'Alloy Wheel, Barrel & Tyre Dressing',
      'Glass Polishing & Trim Restoration',
    ],
    vehicleType: 'Car',
    image: STUDIO_IMAGES.studioCraft,
    imageAlt: 'Master detailer performing precision exterior paint polishing inside dark studio bay',
  },
  {
    id: 'ppf-full-body',
    categoryId: 'ppf',
    categoryLabel: 'Paint Protection Film (PPF)',
    title: 'Full Body & Partial PPF — Gloss & Matte',
    subtitle: 'Full Body PPF · Partial PPF · Precision Installation',
    description:
      'Seamless edge-wrapped installation in high-clarity Gloss PPF or stealth Matte PPF, safeguarding stone-impact zones or the entire vehicle against daily road hazards.',
    highlights: [
      'Full Body PPF & Partial Impact Kits',
      'Ultra-Clear Gloss PPF & Satin Matte PPF',
      'Transparent Paint Protection with Wrapped Edges',
      'Precision PPF Installation in Dust-Controlled Bay',
    ],
    vehicleType: 'Both',
    image: STUDIO_IMAGES.ppfCeramic,
    imageAlt: 'Glossy black sports sedan hood with precision transparent Paint Protection Film',
  },
  {
    id: 'ppf-precision-armor',
    categoryId: 'ppf',
    categoryLabel: 'Paint Protection Film (PPF)',
    title: 'Transparent Premium Paint Protection',
    subtitle: 'High-Impact Zones · Edge-Wrapped Precision · Optical Clarity',
    description:
      'Tailored protection for front bumpers, bonnets, mirrors, fenders, and door edges—preserving factory metallic depth without altering your vehicle’s character.',
    highlights: [
      'Front Clip & High-Wear Panel Coverage',
      'Optically Invisible Transparent Film',
      'Clean Edge Tucking & Seam Alignment',
      'Post-Installation Studio Inspection',
    ],
    vehicleType: 'Both',
    image: STUDIO_IMAGES.paintCorrection,
    imageAlt: 'Mirror-gloss black fender showcasing seamless transparent paint protection finish',
  },
  {
    id: 'ppf-interior-precut',
    categoryId: 'ppf',
    categoryLabel: 'Paint Protection Film (PPF)',
    title: 'Interior Precut PPF',
    subtitle: 'Piano Black Trim · Infotainment Screens · Center Console',
    description:
      'Model-specific computer-plotted transparent film engineered for delicate piano-black consoles, touchscreen displays, instrument clusters, and interior trim—preventing scuffs and swirl marks without blade contact inside your cabin.',
    highlights: [
      'Precision Plotter-Cut Cabin Templates',
      'Zero Blade-On-Trim Contact Inside Vehicle',
      'Infotainment, Gauge Cluster & Gloss Console Coverage',
      'Available in Crystal Gloss & Anti-Glare Satin Finish',
    ],
    processSteps: [
      '01. Cabin Inspection & Trim Mapping — Identify high-touch piano black panels, screens, and switchgear for exact model-year plotter patterns.',
      '02. Computerized Precut Plotting — Cut exact vehicle-specific film templates on our studio plotter beforehand, eliminating razor blades inside the cabin.',
      '03. Anti-Static Cabin Prep — Gentle interior-safe degreasing and dust removal across touchscreens, bezels, and gloss console trim.',
      '04. Precision Wet Alignment — Float and align every precut piece edge-to-edge around buttons, dials, and display corners.',
      '05. Soft Squeegee Extraction & Clarity Check — Evacuate moisture with non-marring interior squeegees and inspect bubble-free optical clarity.',
    ],
    vehicleType: 'Car',
    image: STUDIO_IMAGES.interiorLeather,
    imageAlt: 'Luxury vehicle interior dashboard, center console, and infotainment trim protected with Interior Precut PPF',
  },
  {
    id: 'ceramic-coating-signature',
    categoryId: 'ceramic',
    categoryLabel: 'Ceramic Coating',
    title: 'Premium Multi-Year Ceramic Coating',
    subtitle: 'Multi-Year Packages · Hydrophobic Defense · Gloss Enhancement',
    description:
      'Studio-cured ceramic protection engineered to lock in freshly corrected paintwork with high-contact water beading, UV resistance, and effortless wash maintenance.',
    highlights: [
      'Premium Ceramic Coating Preparation',
      'Multi-Year Ceramic Protection Packages',
      'Deep Wet-Look Gloss Enhancement',
      'Hydrophobic Exterior Paint Protection',
    ],
    vehicleType: 'Both',
    image: STUDIO_IMAGES.ppfCeramic,
    imageAlt: 'Hydrophobic water droplets beading across freshly ceramic-coated black paintwork',
  },
  {
    id: 'graphene-coating-advanced',
    categoryId: 'graphene',
    categoryLabel: 'Graphene Coating',
    title: 'Premium Graphene Surface Protection',
    subtitle: 'Advanced Paint Protection · Gloss & Finish Enhancement',
    description:
      'Next-generation carbon-infused surface coating crafted for rich depth of color, slick tactile finish, and elevated resistance against water spotting and harsh Indian summers.',
    highlights: [
      'Premium Graphene Coating Application',
      'Advanced Paint & Clearcoat Protection',
      'Mirror Gloss & Finish Enhancement',
      'Multi-Stage Pre-Coating Paint Prep',
    ],
    vehicleType: 'Both',
    image: STUDIO_IMAGES.paintCorrection,
    imageAlt: 'Deep wet-look reflection on black SUV door after graphene coating treatment',
  },
  {
    id: 'bike-detailing-studio',
    categoryId: 'bike-detailing',
    categoryLabel: 'Bike Detailing',
    title: 'Motorcycle Detailing, Bike PPF & Ceramic',
    subtitle: 'Bike Detailing · Bike Ceramic Coating · Bike PPF',
    description:
      'Precision care tailored for superbikes, cruisers, and touring motorcycles—protecting fuel tanks, fairings, chrome accents, and exposed engine components.',
    highlights: [
      'Full Motorcycle Detailing & Premium Cleaning',
      'Tank & Fairing Precision Bike PPF',
      'High-Gloss Bike Ceramic Coating',
      'Chrome, Exhaust & Alloy Care',
    ],
    vehicleType: 'Bike',
    image: STUDIO_IMAGES.superbike,
    imageAlt: 'Matte and gloss black superbike freshly detailed inside dark studio bay',
  },
  {
    id: 'customization-restoration',
    categoryId: 'customization',
    categoryLabel: 'Customization & Care',
    title: 'Paint Restoration, Scratch Correction & Care',
    subtitle: 'Scratch Correction · Interior Protection · Exterior Enhancement',
    description:
      'Targeted multi-stage paint restoration and scratch correction paired with bespoke cosmetic enhancements, trim accents, and interior surface protection.',
    highlights: [
      'Swirl & Scratch Correction Polishing',
      'Oxidized Paint Restoration & Clarity',
      'Interior Protection & Exterior Enhancement',
      'Premium Accessories & Cosmetic Enhancement',
    ],
    vehicleType: 'Both',
    image: STUDIO_IMAGES.studioCraft,
    imageAlt: 'Rotary machine paint correction restoring swirl-free mirror clarity on black hood',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Flagship SUV Studio Finish',
    category: 'Car Detailing',
    vehicle: 'Luxury Black SUV',
    caption: 'Multi-stage paint enhancement followed by studio-cured ceramic finish under inspection lighting.',
    image: STUDIO_IMAGES.heroSuv,
    aspect: 'wide',
  },
  {
    id: 'gal-2',
    title: 'Rotary Paint Correction',
    category: 'PPF & Ceramic',
    vehicle: 'Performance Coupe',
    caption: 'Precision swirl removal and clarity restoration prior to full front-clip PPF installation.',
    image: STUDIO_IMAGES.studioCraft,
    aspect: 'square',
  },
  {
    id: 'gal-3',
    title: 'Hydrophobic Surface Beading',
    category: 'PPF & Ceramic',
    vehicle: 'Obsidian Sedan',
    caption: 'Tight water contact angle over freshly protected clearcoat in our Jakhal Mandi detailing bay.',
    image: STUDIO_IMAGES.ppfCeramic,
    aspect: 'wide',
  },
  {
    id: 'gal-4',
    title: 'Nappa Leather & Carbon Cockpit',
    category: 'Interior Craft',
    vehicle: 'Grand Tourer',
    caption: 'Gentle steam cleaning, leather conditioning, and satin matte trim preservation.',
    image: STUDIO_IMAGES.interiorLeather,
    aspect: 'square',
  },
  {
    id: 'gal-5',
    title: 'Superbike Tank & Fairing Armor',
    category: 'Bike Care',
    vehicle: 'Track Superbike',
    caption: 'Custom-trimmed motorcycle PPF and high-temp ceramic protection across tank, fairings, and exhaust.',
    image: STUDIO_IMAGES.superbike,
    aspect: 'tall',
  },
  {
    id: 'gal-6',
    title: 'Mirror-Depth Quarter Panel',
    category: 'Car Detailing',
    vehicle: 'Executive SUV',
    caption: 'Distortion-free inspection bay reflection showing true wet-look gloss correction.',
    image: STUDIO_IMAGES.paintCorrection,
    aspect: 'square',
  },
];

export const STUDIO_PILLARS = [
  {
    number: '01',
    title: 'Professional Detailing',
    description:
      'Methodical decontamination, safe wash chemistry, and panel-by-panel paintwork inspection performed in a controlled studio environment.',
  },
  {
    number: '02',
    title: 'Precision PPF Installation',
    description:
      'Clean edge wrapping, seamless alignment, and optically clear gloss or stealth matte film fitted without compromising factory trim.',
  },
  {
    number: '03',
    title: 'Advanced Ceramic & Graphene Protection',
    description:
      'High-solid surface coatings bonded to freshly corrected clearcoat for lasting gloss and effortless hydrophobic maintenance.',
  },
  {
    number: '04',
    title: 'Premium Paint Enhancement',
    description:
      'Calibrated multi-stage machine polishing that eliminates wash swirls and haze while preserving clearcoat integrity.',
  },
  {
    number: '05',
    title: 'Dedicated Car & Bike Care',
    description:
      'Purpose-built tooling and surface treatments engineered equally for luxury SUVs, daily sedans, cruisers, and superbikes.',
  },
  {
    number: '06',
    title: 'Owner-Led Craftsmanship',
    description:
      'Every vehicle entering Guru Nanak Arts Jakhal receives direct oversight from Avtar Singh and transparent studio consultation.',
  },
];

export const STUDIO_FAQS = [
  {
    question: 'How do I choose between PPF, Ceramic Coating, and Graphene Coating?',
    answer:
      'Paint Protection Film (PPF) creates a physical urethane barrier against stone chips, road rash, and light abrasions, available in Gloss or Matte finishes. Ceramic and Graphene coatings chemically bond to your clearcoat to amplify gloss and repel water, dust, and UV oxidation. Many owners combine PPF on high-impact zones with Ceramic or Graphene across the entire vehicle.',
  },
  {
    question: 'Do you detail both cars and motorcycles at the Jakhal Mandi studio?',
    answer:
      'Yes. We provide dedicated bays and tailored products for cars, SUVs, cruisers, and superbikes—covering full detailing, tank and fairing PPF, ceramic coating, and chrome care.',
  },
  {
    question: 'How are service quotes finalized before work begins?',
    answer:
      'Because every vehicle arrives with a different paint condition, size, and protection goal, we inspect your car or bike in person at Guru Nanak Arts Shop (or discuss photos on WhatsApp) and share a clear tailored package quote before starting.',
  },
  {
    question: 'What are your studio hours and how far ahead should I book?',
    answer:
      'We are open daily from 9:00 AM to 8:00 PM near Vishkarma Mandir, Jakhal Mandi. Reserving a slot online, on WhatsApp, or via Instagram ensures a dedicated bay is ready upon your arrival.',
  },
];
