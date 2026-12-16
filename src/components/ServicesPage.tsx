import React from 'react';
import { Calendar, Clock, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';
import { SERVICES, SERVICE_BOOK_CHAPTERS, SALON_INFO } from '../data/salonData';
import { BlurReveal } from './BlurReveal';
import { FAQSection } from './FAQSection';
import { trackEvent } from '../utils/analytics';

interface ServicesPageProps {
  onSelectService: (serviceId: string) => void;
  onOpenServiceMenu: () => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onSelectService,
  onOpenServiceMenu,
}) => {
  return (
    <section id="services-page" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <BlurReveal className="text-center max-w-3xl mx-auto">
        <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
          Transparent care for hair, skin &amp; bridal
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
          Salon Services &amp; Treatments in Aurangabad, Bihar
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#00105B]/80 leading-relaxed">
          Real Looks Unisex Salon in Dani Bigha (near Vayuputra Fitness Club, Aurangabad, Bihar 824101) offers men’s and women’s haircuts, Keratin, Hair Botox, Nanoplastia, L’Oréal hair colour, O3+ and Korean facials, nail care, and HD bridal makeup.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              trackEvent('pricing_view', { source: 'services_page' });
              onOpenServiceMenu();
            }}
            className="btn bg-[#C9B5E0]/75 hover:bg-[#C9B5E0] text-[#00105B] border-0 font-bold text-xs uppercase rounded-xl glass-btn px-5"
          >
            Open Full Service Menu Book
          </button>
        </div>
      </BlurReveal>

      {/* Featured Service Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service) => (
          <article
            key={service.id}
            className="glass-surface rounded-3xl overflow-hidden border border-[#D4AF37]/40 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden bg-[#00105B]/5">
                <img
                  src={service.image}
                  alt={`${service.name} at Real Looks Unisex Salon in Aurangabad, Bihar`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#6061B6]">
                  <span>{service.categoryName}</span>
                  <span className="inline-flex items-center gap-1 text-[#00105B]/70">
                    <Clock className="w-3.5 h-3.5" />
                    {service.durationMinutes} min
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-[#00105B]">{service.name}</h2>
                <p className="text-xs sm:text-sm text-[#00105B]/75 leading-relaxed">
                  {service.description}
                </p>
                <ul className="space-y-1.5 pt-1">
                  {(service.includes || []).map((inc, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-xs text-[#00105B]/80">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#6061B6] shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-5 pb-5 pt-3 border-t border-[#00105B]/10 flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#00105B]/70">
                {service.priceLabel || 'Enquire for Pricing'}
              </span>
              <button
                type="button"
                onClick={() => {
                  trackEvent('appointment_click', { source: 'services_card', service: service.id });
                  onSelectService(service.id);
                }}
                className="btn btn-sm bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl glass-btn gold-border-btn px-4"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Book</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Complete Crawl-Friendly Catalogue Summary */}
      <div className="glass-cream rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#00105B]">
              Complete Salon Menu Overview
            </h2>
            <p className="text-xs sm:text-sm text-[#00105B]/75 mt-1">
              Consultation-first treatments using sanitized tools and verified L’Oréal, O3+, Kanpeki, and Casmara products.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00105B]">
            <ShieldCheck className="w-4 h-4 text-[#6061B6]" />
            <span>{SALON_INFO.hours}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICE_BOOK_CHAPTERS.map((chapter) => (
            <div key={chapter.id} className="p-4 rounded-2xl bg-white/80 border border-[#00105B]/10 space-y-2">
              <h3 className="text-sm font-extrabold text-[#00105B]">{chapter.title}</h3>
              <p className="text-xs text-[#6061B6] font-semibold">{chapter.subtitle}</p>
              <p className="text-xs text-[#00105B]/75 leading-relaxed">
                {chapter.items.join(' • ')}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#00105B]/70 flex items-center gap-1.5 pt-2">
          <MapPin className="w-3.5 h-3.5 text-[#6061B6] shrink-0" />
          <span>{SALON_INFO.address}</span>
        </p>
      </div>

      <FAQSection />
    </section>
  );
};
