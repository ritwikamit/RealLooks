export type ServiceCategory =
  | 'hair'
  | 'grooming'
  | 'facial'
  | 'spa'
  | 'bridal';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  categoryName: string;
  description: string;
  durationMinutes: number;
  price?: number;
  priceLabel?: string;
  targetGender: 'Unisex' | 'Men' | 'Women';
  isPopular?: boolean;
  image?: string;
  includes?: string[];
}

export interface ServiceBookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  note?: string;
  items: string[];
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experienceYears: number;
  availableDays: number[];
  avatar: string;
  bio?: string;
  specialties?: string[];
}

export interface BookingRequest {
  id: string;
  serviceId: string;
  serviceName: string;
  servicePrice?: number;
  serviceDuration: number;
  stylistId: string;
  stylistName: string;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  email?: string;
  notes?: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  date: string;
  service: string;
  comment: string;
  verified: boolean;
}

export interface ReelItem {
  id: string;
  title: string;
  category: 'feature' | 'hair' | 'grooming' | 'bridal';
  categoryLabel: string;
  videoUrl: string;
  posterUrl?: string;
  orientation?: 'portrait' | 'landscape';
  description: string;
  featuredOnHome?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'all' | 'ambience' | 'makeup' | 'haircare' | 'reception' | 'waiting' | 'crew';
  categoryLabel: string;
  imageUrl: string;
  description?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CmsContent {
  heroVideoUrl: string;
  heroPosterUrl: string;
  heroTagline: string;
  heroSubtitle: string;
  studioVibeHeading: string;
  studioVibeLead: string;
  studioVibeBody: string;
  bridalHeading: string;
  bridalBody: string;
  crewSpotlightHeading: string;
  crewSpotlightBody: string;
  aboutHeading: string;
  aboutBody: string;
  aboutBuildingHeading: string;
  aboutBuildingBody: string;
  visitHeading: string;
  visitSubtitle: string;
  visitAddress: string;
  visitShortAddress: string;
  visitHours: string;
  photos: {
    crewMain: string;
    frontMain: string;
    frontLocation: string;
    reception: string;
    waiting: string;
    haircare: string;
    makeup1: string;
    makeup2: string;
    footerBg: string;
  };
  reels: ReelItem[];
  gallery: GalleryItem[];
  stylists: Stylist[];
  reviews: ReviewItem[];
  updatedAt?: string;
}

export interface BookingEnquiry {
  id: string;
  serviceName: string;
  servicePrice?: number;
  stylistId: string;
  stylistName: string;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  status: 'SENT_WHATSAPP' | 'CONFIRMED' | 'COMPLETED';
  createdAt: string;
}
