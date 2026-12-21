import { PageView } from '../components/Navbar';
import { SALON_INFO, SERVICES, STYLISTS, FAQS } from '../data/salonData';

export const CANONICAL_ORIGIN = 'https://www.reallooks.in';
export const SALON_ENTITY_ID = `${CANONICAL_ORIGIN}/#salon`;

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  robots: string;
  breadcrumbLabel: string;
}

export const ROUTE_META: Record<PageView, RouteSeoMeta> = {
  home: {
    path: '/',
    title: 'Real Looks Unisex Salon | Best Salon in Aurangabad, Bihar',
    description:
      'Real Looks Unisex Salon (4.9/5 on Google) in Dani Bigha, Aurangabad, Bihar — a top-rated unisex salon near me for men’s & women’s haircuts, Keratin, Hair Botox, Nanoplastia, O3+ & Korean facials, nail art, and HD bridal makeup. Open daily 9 AM – 9 PM.',
    keywords:
      'best salon in Aurangabad, best salon in Aurangabad Bihar, best unisex salon near me, Real Looks Unisex Salon, salon in Aurangabad Bihar, unisex salon in Aurangabad Bihar, best hair salon in Aurangabad, beauty salon in Aurangabad Bihar, Dani Bigha salon, bridal makeup Aurangabad Bihar',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Home',
  },
  services: {
    path: '/services',
    title: 'Salon Services & Treatments in Aurangabad, Bihar | Real Looks',
    description:
      'Explore men’s & women’s haircuts, Keratin, Hair Botox, Nanoplastia, L’Oréal hair colour, O3+ & Korean facials, nail art, and HD bridal makeup at Real Looks in Dani Bigha, Aurangabad, Bihar.',
    keywords:
      'Keratin treatment in Aurangabad Bihar, Hair Botox in Aurangabad, Nanoplastia treatment in Aurangabad, O3+ facial Aurangabad, Korean facial Aurangabad, bridal makeup Aurangabad, nail extensions Aurangabad',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Services',
  },
  cuts: {
    path: '/cuts',
    title: 'Haircuts & Hair Styling in Aurangabad, Bihar | Real Looks',
    description:
      'Watch real haircut, skin fade, beard styling, hair treatment, and HD bridal makeup reels from Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.',
    keywords:
      'best haircut in Aurangabad Bihar, men haircut in Aurangabad, women haircut in Aurangabad, hairdresser in Aurangabad, men grooming Aurangabad',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Cuts',
  },
  ambience: {
    path: '/ambience',
    title: 'Studio Ambience, Bridal Room & Wash Zone | Real Looks Aurangabad',
    description:
      'See real photographs of Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar—our styling floor, private bridal makeup room, hair wash zone, and calm waiting lounge.',
    keywords:
      'Real Looks Salon photos, unisex salon interior Aurangabad Bihar, private bridal makeup room Aurangabad',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Ambience',
  },
  crew: {
    path: '/crew',
    title: 'Meet Our Hairstylists, Beauticians & Barbers | Real Looks Aurangabad',
    description:
      'Meet the unisex hairstylists, beauticians, makeup artists, and barbers at Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar. Book directly with your preferred specialist.',
    keywords:
      'professional hair stylist in Aurangabad, hairdresser in Aurangabad Bihar, bridal makeup artist in Aurangabad Bihar, Real Looks crew',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Crew',
  },
  about: {
    path: '/about',
    title: 'About Real Looks Unisex Salon | Dani Bigha, Aurangabad, Bihar',
    description:
      'Learn about Real Looks Unisex Salon near Vayuputra Fitness Club in Dani Bigha, Aurangabad, Bihar 824101—sanitized tools, genuine brands, FAQs, and directions from nearby towns.',
    keywords:
      'Real Looks Unisex Salon Aurangabad, Dani Bigha salon, Aurangabad Bihar salon near Vayuputra Fitness Club, beauty parlour in Aurangabad Bihar',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'About',
  },
  contact: {
    path: '/contact',
    title: 'Visit & Book Appointment | Dani Bigha, Aurangabad, Bihar | Real Looks',
    description:
      'Find Real Looks Unisex Salon at Q957+RR4, near Vayuputra Fitness Club, Dani Bigha, Aurangabad, Bihar 824101. Open daily 9 AM – 9 PM. Call, WhatsApp, or get Google Maps directions.',
    keywords:
      'Real Looks Salon location, Real Looks Salon contact number, Real Looks Salon appointment, salon near Dani Bigha Aurangabad Bihar',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Visit',
  },
  review: {
    path: '/review',
    title: 'Share Your Feedback | Real Looks Unisex Salon Aurangabad',
    description:
      'Thank you for visiting Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar. Share your honest experience to help us improve and help others find our salon.',
    keywords: 'Real Looks Salon reviews, Real Looks Unisex Salon Aurangabad feedback',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbLabel: 'Review Us',
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy | Real Looks Unisex Salon, Aurangabad, Bihar',
    description:
      'Privacy Policy explaining how Real Looks Unisex Salon handles appointment enquiry details in Dani Bigha, Aurangabad, Bihar.',
    keywords: 'Real Looks Unisex Salon privacy policy',
    robots: 'noindex, follow',
    breadcrumbLabel: 'Privacy Policy',
  },
  terms: {
    path: '/terms',
    title: 'Terms & Conditions | Real Looks Unisex Salon, Aurangabad, Bihar',
    description:
      'Appointment and service terms for Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.',
    keywords: 'Real Looks Unisex Salon terms and conditions',
    robots: 'noindex, follow',
    breadcrumbLabel: 'Terms & Conditions',
  },
  cookies: {
    path: '/cookies',
    title: 'Cookies Policy | Real Looks Unisex Salon, Aurangabad, Bihar',
    description:
      'Cookies Policy for Real Looks Unisex Salon website (www.reallooks.in).',
    keywords: 'Real Looks Unisex Salon cookies policy',
    robots: 'noindex, follow',
    breadcrumbLabel: 'Cookies Policy',
  },
  admin: {
    path: '/admin',
    title: 'Admin CMS | Real Looks Unisex Salon',
    description: 'Admin content management and WhatsApp booking watch for Real Looks Unisex Salon.',
    keywords: 'Real Looks CMS',
    robots: 'noindex, nofollow',
    breadcrumbLabel: 'Admin',
  },
};

export function canonicalUrlFor(page: PageView): string {
  const path = ROUTE_META[page].path;
  return `${CANONICAL_ORIGIN}${path}`;
}

export function buildSalonEntitySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['HairSalon', 'BeautySalon'],
    '@id': SALON_ENTITY_ID,
    name: SALON_INFO.name,
    alternateName: [
      'Real Looks Salon',
      'Real Looks Aurangabad',
      'Real Looks Salon Dani Bigha',
      'Best Unisex Salon in Aurangabad Bihar',
    ],
    slogan: SALON_INFO.tagline,
    description:
      'Real Looks Unisex Salon is a top-rated (4.9/5 on Google) hair and beauty salon in Dani Bigha, Aurangabad, Bihar, offering men’s and women’s haircuts, beard styling, Keratin, Hair Botox, Nanoplastia, O3+ & Korean facials, nail care, and private HD bridal makeup.',
    url: `${CANONICAL_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${CANONICAL_ORIGIN}/favicon-192x192.png`,
      width: 192,
      height: 192,
    },
    image: [
      `${CANONICAL_ORIGIN}/og-preview-v2.jpg`,
      `${CANONICAL_ORIGIN}/images/salon/front/front-1.webp`,
      `${CANONICAL_ORIGIN}/images/salon/reception/reception-1.webp`,
    ],
    telephone: '+919296142113',
    email: SALON_INFO.email,
    priceRange: '₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Q957+RR4, near Vayuputra Fitness Club, Dani Bigha',
      addressLocality: 'Aurangabad',
      addressRegion: 'Bihar',
      postalCode: '824101',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 24.752,
      longitude: 84.374,
    },
    hasMap: SALON_INFO.mapsUrl,
    availableLanguage: ['English', 'Hindi'],
    areaServed: [
      {
        '@type': 'City',
        name: 'Aurangabad',
        containedInPlace: { '@type': 'State', name: 'Bihar' },
      },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '09:00',
        closes: '21:00',
      },
    ],
    sameAs: [SALON_INFO.instagram, SALON_INFO.facebook],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Unisex Hair, Skin, Nail & Bridal Services',
      itemListElement: SERVICES.map((svc) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: svc.name,
          description: svc.description,
          provider: { '@id': SALON_ENTITY_ID },
        },
      })),
    },
  };
}

export function buildRouteSchemas(page: PageView): Record<string, unknown>[] {
  const meta = ROUTE_META[page];
  const pageUrl = canonicalUrlFor(page);

  const webSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    name: SALON_INFO.name,
    url: `${CANONICAL_ORIGIN}/`,
    publisher: { '@id': SALON_ENTITY_ID },
  };

  const pageType =
    page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : 'WebPage';

  const webPage = {
    '@context': 'https://schema.org',
    '@type': pageType,
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': `${CANONICAL_ORIGIN}/#website` },
    about: { '@id': SALON_ENTITY_ID },
  };

  const breadcrumbItems =
    page === 'home'
      ? [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${CANONICAL_ORIGIN}/`,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${CANONICAL_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.breadcrumbLabel,
            item: pageUrl,
          },
        ];

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const schemas: Record<string, unknown>[] = [buildSalonEntitySchema(), webSite, webPage, breadcrumb];

  if (page === 'crew') {
    const crewSchemas = STYLISTS.filter((s) => s.id !== 'any').map((member) => ({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
      description: member.bio,
      image: `${CANONICAL_ORIGIN}${member.avatar}`,
      worksFor: { '@id': SALON_ENTITY_ID },
    }));
    schemas.push(...crewSchemas);
  }

  if (page === 'about' || page === 'services') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  return schemas;
}
