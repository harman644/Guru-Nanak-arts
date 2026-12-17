export type ServiceCategoryId =
  | 'car-detailing'
  | 'ppf'
  | 'ceramic'
  | 'graphene'
  | 'bike-detailing'
  | 'customization';

export interface ServiceOffering {
  id: string;
  categoryId: ServiceCategoryId;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  processSteps?: string[];
  vehicleType: 'Car' | 'Bike' | 'Both';
  image: string;
  imageAlt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Car Detailing' | 'PPF & Ceramic' | 'Interior Craft' | 'Bike Care';
  vehicle: string;
  caption: string;
  image: string;
  aspect: 'tall' | 'wide' | 'square';
}

export type DeliveryChannel = 'WhatsApp' | 'Instagram' | 'Gmail';

export interface BookingRecord {
  reference: string;
  serviceId: string;
  serviceName: string;
  vehicleType: 'Car' | 'Bike';
  vehicleBrand: string;
  vehicleModel: string;
  preferredDate: string;
  timeSlot: string;
  slotId?: string;
  timezone?: string;
  customerName: string;
  phone: string;
  registrationNumber: string;
  notes: string;
  preferredChannels: DeliveryChannel[];
  status: 'Confirmed';
  createdAt: string;
}

export interface TimeSlotAvailability {
  id: string;
  slot: string;
  label: string;
  startTime?: string;
  endTime?: string;
  available: boolean;
}
