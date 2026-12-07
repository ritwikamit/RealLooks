import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { Calendar, Heart, Users } from 'lucide-react';
import { Navbar, PageView } from './components/Navbar';
import { LoadingScreen } from './components/LoadingScreen';
import { HeroSection } from './components/HeroSection';
import { StudioVibeSection } from './components/StudioVibeSection';
import { ReelVideoCard } from './components/ReelVideoCard';
import { GallerySection } from './components/GallerySection';
import { CrewSection } from './components/CrewSection';
import { ReviewUsSection } from './components/ReviewUsSection';
import { AboutSection } from './components/AboutSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FAQSection } from './components/FAQSection';
import { LocationContactSection } from './components/LocationContactSection';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { ScrollProgressButton } from './components/ScrollProgressButton';
import { BookingModal } from './components/BookingModal';
import { ServicesBookModal } from './components/ServicesBookModal';
import { CookieBanner } from './components/CookieBanner';
import { LegalPage } from './components/LegalPage';
import { BlurReveal } from './components/BlurReveal';
import { REEL_VIDEOS, SALON_PHOTOS, SALON_INFO } from './data/salonData';

const VALID_PAGES: PageView[] = [
  'home',
  'cuts',
  'ambience',
  'crew',
  'review',
  'about',
  'contact',
  'privacy',
  'terms',
  'cookies',
];

const PAGE_META: Record<PageView, { title: string; description: string }> = {
  home: {
    title: 'Best Salon in Aurangabad, Bihar | Real Looks Unisex Salon — Best Salon Near Me',
    description:
      'Real Looks Unisex Salon is the best salon in Aurangabad, Bihar (4.9★ on Google) in Dani Bigha near Vayuputra Fitness Club. Best salon near me for haircuts, Keratin, Hair Botox, Korean facials, and HD bridal makeup.',
  },
  cuts: {
    title: 'Haircuts, Fades & Bridal Reels | Best Salon in Aurangabad, Bihar — Real Looks',
    description:
      'Watch real haircut, beard fade, Keratin, Hair Botox, and HD bridal makeup transformations from Real Looks Unisex Salon — the best salon in Aurangabad, Bihar.',
  },
  ambience: {
    title: 'Salon Studio & Bridal Room Photos | Best Salon Near Me in Aurangabad — Real Looks',
    description:
      'Tour Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar: styling floor, private bridal makeup room, hair wash zone, and waiting lounge.',
  },
  crew: {
    title: 'Meet Our Salon Crew | Best Salon in Aurangabad, Bihar — Real Looks',
    description:
      'Meet our hairstylists, barbers, beauticians, and bridal makeup artists at Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.',
  },
  review: {
    title: 'Review Real Looks Unisex Salon | Best Salon in Aurangabad, Bihar',
    description:
      'Share your visit at Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar — rated 4.9/5 on Google as the best salon near me.',
  },
  about: {
    title: 'About Real Looks Unisex Salon | Best Salon in Aurangabad, Bihar',
    description:
      'Meet the team behind Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar. Sanitized tools, genuine L’Oréal & O3+ brands, and 4.9★ care.',
  },
  contact: {
    title: 'Visit & Book Appointment | Best Salon Near Me in Aurangabad, Bihar — Real Looks',
    description:
      'Find Real Looks Unisex Salon in Dani Bigha near Vayuputra Fitness Club, Aurangabad, Bihar 824101. Open daily 9 AM – 9 PM. Book your chair today.',
  },
  privacy: {
    title: 'Privacy Policy | Real Looks Unisex Salon — Best Salon in Aurangabad, Bihar',
    description: 'Privacy Policy for Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.',
  },
  terms: {
    title: 'Terms & Conditions | Real Looks Unisex Salon — Best Salon in Aurangabad, Bihar',
    description: 'Terms and Conditions for appointments and services at Real Looks Unisex Salon, Aurangabad, Bihar.',
  },
  cookies: {
    title: 'Cookies Policy | Real Looks Unisex Salon — Best Salon in Aurangabad, Bihar',
    description: 'Cookies Policy for Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.',
  },
};

const pageFromLocation = (): PageView => {
  if (typeof window === 'undefined') return 'home';
  const queryPage = new URLSearchParams(window.location.search).get('page') as PageView | null;
  if (queryPage && VALID_PAGES.includes(queryPage)) return queryPage;
  const segment = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as PageView;
  return VALID_PAGES.includes(segment) ? segment : 'home';
};

export default function App() {
  const [activePage, setActivePage] = useState<PageView>(pageFromLocation);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isServiceMenuOpen, setIsServiceMenuOpen] = useState(false);

  const bridalReel = REEL_VIDEOS.find((r) => r.id === 'reel-bridal-1');
  const featuredCutReels = REEL_VIDEOS.filter(
    (r) => r.id !== 'reel-feature' && r.id !== 'reel-bridal-1'
  ).slice(0, 3);

  const lenisRef = React.useRef<Lenis | null>(null);

  useEffect(() => {
    const isTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isBookingOpen || isServiceMenuOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isBookingOpen, isServiceMenuOpen]);

  useEffect(() => {
    const onPopState = () => setActivePage(pageFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = PAGE_META[activePage];
    document.title = meta.title;
    const setMeta = (selector: string, content: string) => {
      document.querySelector(selector)?.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
    setMeta('meta[name="twitter:title"]', meta.title);
    setMeta('meta[name="twitter:description"]', meta.description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const path = activePage === 'home' ? '/' : `/${activePage}`;
      canonical.setAttribute('href', `${window.location.origin}${path}`);
    }
  }, [activePage]);

  const handleNavigate = (page: PageView) => {
    setActivePage(page);
    const nextPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== nextPath || window.location.search) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBooking = () => {
    setSelectedStylistId(null);
    setIsBookingOpen(true);
  };

  const handleBookWithStylist = (stylistId: string) => {
    setSelectedStylistId(stylistId);
    setIsBookingOpen(true);
  };

  const handleSelectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FCF9EC] text-[#00105B]">
      <LoadingScreen />

      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onBookClick={openBooking}
        onOpenServiceMenu={() => setIsServiceMenuOpen(true)}
      />

      <main className="flex-1 w-full">
        {activePage === 'home' && (
          <>
            <HeroSection
              onStartBooking={openBooking}
              onExploreCuts={() => handleNavigate('cuts')}
            />

            <StudioVibeSection onBookClick={openBooking} />

            {/* Bridal Makeup Video Reference Spotlight */}
            {bridalReel && (
              <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="glass-mint rounded-3xl p-6 sm:p-10 lg:p-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
                      <BlurReveal>
                        <p className="font-script text-3xl sm:text-4xl text-[#6061B6]">
                          For the mornings you remember forever
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight leading-tight mt-2">
                          Bridal, HD & Airbrush Makeup
                        </h2>
                        <p className="text-sm sm:text-base text-[#00105B]/80 leading-relaxed mt-3">
                          A calm, private makeup room where everything moves at your pace, from soft natural looks to reception HD glam and draping.
                        </p>
                      </BlurReveal>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                        <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-sm border border-white/70">
                          <img
                            src={SALON_PHOTOS.makeup1}
                            alt="Real Looks Private Bridal Makeup Room"
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-sm border border-white/70">
                          <img
                            src={SALON_PHOTOS.makeup2}
                            alt="Real Looks Bridal Vanity and Dressing Suite"
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectService('bridal-makeover')}
                        className="btn bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase tracking-wider rounded-xl glass-btn gold-border-btn px-6"
                      >
                        <Heart className="w-4 h-4 text-[#D4AF37]" />
                        <span>Enquire Bridal Trial</span>
                      </button>
                    </div>

                    <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
                      <ReelVideoCard reel={bridalReel} />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 3 Featured Haircut Reels on Landing Page */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <BlurReveal>
                  <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
                    Confidence in every detail
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
                    Fresh From the Chair
                  </h2>
                </BlurReveal>

                <button
                  type="button"
                  onClick={() => handleNavigate('cuts')}
                  className="btn btn-sm bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase rounded-xl glass-btn gold-border-btn px-5 self-start sm:self-auto"
                >
                  Watch All Cuts
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {featuredCutReels.map((reel) => (
                  <ReelVideoCard key={reel.id} reel={reel} />
                ))}
              </div>
            </section>

            {/* Crew Spotlight Section */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="glass-surface rounded-3xl p-6 sm:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 rounded-2xl overflow-hidden aspect-[4/3] shadow-md border border-white/80">
                    <img
                      src={SALON_PHOTOS.crewMain}
                      alt="Real Looks Unisex Salon Crew in Aurangabad"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="lg:col-span-6 space-y-4">
                    <BlurReveal>
                      <p className="font-script text-3xl sm:text-4xl text-[#6061B6]">
                        {SALON_INFO.tagline}
                      </p>
                      <h2 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight mt-2">
                        The People Behind Every Smile
                      </h2>
                      <p className="text-sm sm:text-base text-[#00105B]/80 leading-relaxed mt-3">
                        Friendly stylists who remember how you like your fade and take the time to get every detail right.
                      </p>
                    </BlurReveal>
                    <button
                      type="button"
                      onClick={() => handleNavigate('crew')}
                      className="btn bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase tracking-wider rounded-xl glass-btn gold-border-btn px-6"
                    >
                      <Users className="w-4 h-4 text-[#D4AF37]" />
                      <span>Meet Our Crew</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Separate Ambience Section on Landing Page */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <BlurReveal>
                  <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
                    Calm, clean & welcoming
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
                    Our Studio Ambience
                  </h2>
                </BlurReveal>

                <button
                  type="button"
                  onClick={() => handleNavigate('ambience')}
                  className="btn btn-sm bg-[#C9B5E0]/75 hover:bg-[#C9B5E0] text-[#00105B] border-0 font-bold text-xs uppercase rounded-xl glass-btn px-5 self-start sm:self-auto"
                >
                  View All Ambience
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] relative shadow-sm">
                  <img
                    src={SALON_PHOTOS.reception}
                    alt="Real Looks Reception Desk"
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#00105B]/85 to-transparent text-[#FCF9EC]">
                    <p className="text-xs font-bold">Warm Reception</p>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden aspect-[4/3] relative shadow-sm">
                  <img
                    src={SALON_PHOTOS.waiting}
                    alt="Real Looks Waiting Lounge"
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#00105B]/85 to-transparent text-[#FCF9EC]">
                    <p className="text-xs font-bold">Calm Waiting Lounge</p>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden aspect-[4/3] relative shadow-sm">
                  <img
                    src={SALON_PHOTOS.haircare}
                    alt="Real Looks Hair Wash & Spa Zone"
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#00105B]/85 to-transparent text-[#FCF9EC]">
                    <p className="text-xs font-bold">Hair Care & Wash Zone</p>
                  </div>
                </div>
              </div>
            </section>

            <AboutSection />
            <TestimonialsSection />
            <LocationContactSection />
          </>
        )}

        {activePage === 'cuts' && (
          <div className="pt-6">
            <GallerySection key="cuts" mode="cuts" />
          </div>
        )}

        {activePage === 'ambience' && (
          <div className="pt-6">
            <GallerySection key="ambience" mode="ambience" />
          </div>
        )}

        {activePage === 'crew' && (
          <div className="pt-6">
            <CrewSection onBookWithStylist={handleBookWithStylist} />
          </div>
        )}

        {activePage === 'review' && (
          <div className="pt-6">
            <ReviewUsSection />
          </div>
        )}

        {activePage === 'about' && (
          <div className="pt-6">
            <AboutSection showBuildingSection />
            <FAQSection />
          </div>
        )}

        {activePage === 'contact' && (
          <div className="pt-6">
            <LocationContactSection isStandalonePage />
            <TestimonialsSection />
          </div>
        )}

        {(activePage === 'privacy' || activePage === 'terms' || activePage === 'cookies') && (
          <LegalPage type={activePage} onBack={() => handleNavigate('home')} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onBookClick={openBooking}
        onOpenServiceMenu={() => setIsServiceMenuOpen(true)}
      />
      <MobileStickyBar onBookClick={openBooking} />
      <ScrollProgressButton onOpenServiceMenu={() => setIsServiceMenuOpen(true)} />
      <CookieBanner onOpenCookiesPolicy={() => handleNavigate('cookies')} />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialServiceId={selectedServiceId}
        initialStylistId={selectedStylistId}
      />

      <ServicesBookModal
        isOpen={isServiceMenuOpen}
        onClose={() => setIsServiceMenuOpen(false)}
        onBookService={openBooking}
      />
    </div>
  );
}
