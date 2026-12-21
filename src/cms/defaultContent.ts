import {
  HERO_REEL_URL,
  SALON_INFO,
  SALON_PHOTOS,
  REEL_VIDEOS,
  GALLERY_ITEMS,
  STYLISTS,
  REVIEWS,
} from '../data/salonData';
import { CmsContent } from '../types';

export const DEFAULT_CMS_CONTENT: CmsContent = {
  heroVideoUrl: HERO_REEL_URL,
  heroPosterUrl: '/videos/posters/hero-reel.webp',
  heroTagline: SALON_INFO.tagline,
  heroSubtitle: 'Clean cuts, beard craft, skin care & bridal makeup in Dani Bigha, Aurangabad.',
  studioVibeHeading: 'Step Inside Real Looks, Dani Bigha',
  studioVibeLead:
    'Walking into a salon shouldn’t feel loud or hurried. We built a calm, air-conditioned space in Aurangabad where you can sit down, take a breath, and talk openly about what you want, whether it’s a quick trim before an interview or getting ready for your wedding day.',
  studioVibeBody:
    'When you leave our chair, we want you to feel lighter, sharper, and completely comfortable in your own skin.',
  bridalHeading: 'Bridal, HD & Airbrush Makeup',
  bridalBody:
    'A calm, private makeup room where everything moves at your pace, from soft natural looks to reception HD glam and draping.',
  crewSpotlightHeading: 'The People Behind Every Smile',
  crewSpotlightBody:
    'Friendly stylists who remember how you like your fade and take the time to get every detail right.',
  aboutHeading: 'Built Around Listening & Honest Craft',
  aboutBody:
    'Right near Vayuputra Fitness Club in Dani Bigha, Aurangabad, we bring together modern hairdressing, beard craft, and gentle skin care, without the rush.',
  aboutBuildingHeading: 'Step Into Our Dani Bigha Studio',
  aboutBuildingBody:
    'Look for the Real Looks Unisex Salon storefront near Vayuputra Fitness Club in Dani Bigha, Aurangabad, with easy parking right outside.',
  visitHeading: 'Find Us & Share Your Visit',
  visitSubtitle: 'Right in Dani Bigha near Vayuputra Fitness Club, with easy parking outside.',
  visitAddress: SALON_INFO.address,
  visitShortAddress: SALON_INFO.shortAddress,
  visitHours: SALON_INFO.hours,
  photos: {
    crewMain: SALON_PHOTOS.crewMain,
    frontMain: SALON_PHOTOS.frontMain,
    frontLocation: SALON_PHOTOS.frontLocation,
    reception: SALON_PHOTOS.reception,
    waiting: SALON_PHOTOS.waiting,
    haircare: SALON_PHOTOS.haircare,
    makeup1: SALON_PHOTOS.makeup1,
    makeup2: SALON_PHOTOS.makeup2,
    footerBg: SALON_PHOTOS.footerBg,
  },
  reels: REEL_VIDEOS.map((r) => ({ ...r, orientation: r.orientation || 'portrait' })),
  gallery: GALLERY_ITEMS.map((g) => ({ ...g })),
  stylists: STYLISTS.map((s) => ({ ...s })),
  reviews: REVIEWS.map((r) => ({ ...r })),
};
