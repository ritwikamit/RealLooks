import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Award, HeartHandshake, MapPin, Navigation } from 'lucide-react';
import { SALON_INFO, SALON_PHOTOS } from '../data/salonData';
import { BlurReveal } from './BlurReveal';

interface AboutSectionProps {
  showBuildingSection?: boolean;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ showBuildingSection = false }) => {
  return (
    <motion.section
      id="about"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20 space-y-10"
    >
      <div className="glass-cream rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl overflow-hidden shadow-md aspect-[4/3]">
              <img
                src={SALON_PHOTOS.reception}
                alt="Real Looks Unisex Salon Reception in Dani Bigha, Aurangabad"
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl glass-surface">
                <span className="text-lg font-extrabold text-[#00105B] block">4.9 / 5</span>
                <span className="text-[11px] font-semibold text-[#00105B]/65">Google Score</span>
              </div>
              <div className="p-3 rounded-xl bg-[#C9B5E0]/55 backdrop-blur-md">
                <span className="text-lg font-extrabold text-[#00105B] block">100%</span>
                <span className="text-[11px] font-semibold text-[#00105B]/65">Clean Tools</span>
              </div>
              <div className="p-3 rounded-xl bg-[#6061B6]/20 backdrop-blur-md">
                <span className="text-lg font-extrabold text-[#00105B] block">Unisex</span>
                <span className="text-[11px] font-semibold text-[#00105B]/65">Men & Women</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <BlurReveal>
              <p className="font-script text-3xl sm:text-4xl text-[#6061B6]">
                {SALON_INFO.tagline}
              </p>

              {showBuildingSection ? (
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] leading-tight mt-2">
                  Built Around Listening & Honest Craft
                  <span className="sr-only"> — Best Unisex Salon in Aurangabad, Bihar</span>
                </h1>
              ) : (
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] leading-tight mt-2">
                  Built Around Listening & Honest Craft
                </h2>
              )}

              <p className="text-sm sm:text-base text-[#00105B]/80 leading-relaxed mt-3">
                Right near Vayuputra Fitness Club in Dani Bigha, Aurangabad, we bring together modern hairdressing, beard craft, and gentle skin care, without the rush.
              </p>
            </BlurReveal>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-xl glass-surface space-y-1.5">
                <HeartHandshake className="w-5 h-5 text-[#6061B6]" />
                <h3 className="text-xs font-bold text-[#00105B]">We Listen First</h3>
                <p className="text-[11px] text-[#00105B]/70 leading-relaxed">
                  Every visit begins with a quick chat about what suits you.
                </p>
              </div>

              <div className="p-4 rounded-xl glass-surface space-y-1.5">
                <ShieldCheck className="w-5 h-5 text-[#00105B]" />
                <h3 className="text-xs font-bold text-[#00105B]">Sanitized Tools</h3>
                <p className="text-[11px] text-[#00105B]/70 leading-relaxed">
                  UV-cleaned scissors, fresh blades, and clean wraps every time.
                </p>
              </div>

              <div className="p-4 rounded-xl glass-surface space-y-1.5">
                <Award className="w-5 h-5 text-[#6061B6]" />
                <h3 className="text-xs font-bold text-[#00105B]">Genuine Brands</h3>
                <p className="text-[11px] text-[#00105B]/70 leading-relaxed">
                  L’Oréal, O3+, Kanpeki, Casmara, and formaldehyde-free care.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#00105B]/75 pt-1">
              <MapPin className="w-4 h-4 text-[#6061B6] flex-shrink-0" />
              <span>{SALON_INFO.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Separate Building Front2 Section on the About Page */}
      {showBuildingSection && (
        <div className="glass-surface rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex justify-center">
              <div className="rounded-2xl overflow-hidden shadow-md max-w-xs w-full aspect-[3/4] border border-white/80">
                <img
                  src={SALON_PHOTOS.frontLocation}
                  alt="Real Looks Unisex Salon Building Exterior in Dani Bigha, Aurangabad"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="font-script text-3xl text-[#6061B6]">Easy to spot from the road</p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#00105B]">
                Finding Our Studio in Dani Bigha
              </h3>
              <p className="text-sm sm:text-base text-[#00105B]/80 leading-relaxed">
                Look for our signboard right above Spykar and below Vayuputra Fitness Club in Dani Bigha, Aurangabad, Bihar 824101. Step up the stairs to a calm, air-conditioned space open every day from 9:00 AM to 9:00 PM.
              </p>
              <p className="text-xs sm:text-sm text-[#00105B]/75 leading-relaxed">
                Our only physical storefront is in Dani Bigha, Aurangabad, Bihar. Guests visiting for bridal makeup, Keratin, Hair Botox, or Nanoplastia also travel in easily by road from nearby towns across Aurangabad district including Deo, Obra, Barun, Madanpur, Rafiganj, Nabinagar, Daudnagar, Amba, and Kutumba, with parking available outside.
              </p>
              <a
                href={SALON_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase rounded-xl glass-btn gold-border-btn px-5"
              >
                <Navigation className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </motion.section>
  );
};
