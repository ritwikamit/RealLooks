import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Scissors, MapPin, Clock, Phone, CheckCircle2 } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';
import { useCms } from '../cms/CmsContext';

interface HeroSectionProps {
  onStartBooking: () => void;
  onExploreCuts: () => void;
}

const ROTATING_WORDS = ['STORY.', 'SIGNATURE.', 'CONFIDENCE.', 'STYLE.', 'GLOW.'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartBooking,
  onExploreCuts,
}) => {
  const { content } = useCms();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="home" className="w-full px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-6 sm:pb-8">
      <div
        ref={containerRef}
        className="relative max-w-7xl mx-auto min-h-[76dvh] sm:min-h-[82vh] rounded-2xl sm:rounded-3xl overflow-hidden flex items-center justify-center px-4 sm:px-12 py-12 sm:py-16 shadow-[0_24px_60px_rgba(0,0,0,0.14)]"
      >
        <video
          ref={videoRef}
          src={content.heroVideoUrl}
          poster={content.heroPosterUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
        <div
          className="absolute inset-0 z-0 bg-gradient-to-b from-black/52 via-black/42 to-black/68"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl w-full text-center flex flex-col items-center gap-4 sm:gap-5"
        >
          <p className="font-script text-3xl sm:text-4xl text-[#C9B5E0] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            {content.heroTagline}
          </p>

          <h1 className="font-luxury flex flex-col items-center tracking-wide leading-[1.02]">
            <span className="text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FCF9EC] uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.55)]">
              YOUR LOOK.
            </span>

            <span className="inline-flex items-baseline justify-center gap-2 sm:gap-3 flex-wrap mt-1">
              <span className="text-4xl sm:text-6xl lg:text-[4.75rem] font-bold uppercase text-[#FCF9EC] drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
                YOUR
              </span>
              <span className="relative inline-block min-w-[6ch] text-left">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_WORDS[wordIndex]}
                    initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }}
                    exit={{ opacity: 0, y: -14, filter: 'blur(8px)' }}
                    transition={{
                      opacity: { duration: 0.35 },
                      y: { duration: 0.35 },
                      filter: { duration: 0.35 },
                      backgroundPosition: { duration: 4, repeat: Infinity, ease: 'linear' },
                    }}
                    className="inline-block text-4xl sm:text-6xl lg:text-[4.75rem] font-bold uppercase bg-gradient-to-r from-[#FFF1A8] via-[#D4AF37] to-[#FFE27A] bg-[length:200%_auto] bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
                  >
                    {ROTATING_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
            <span className="sr-only">
              {' '}— Best Unisex Salon in Aurangabad, Bihar | Best Salon Near Me in Dani Bigha
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#FCF9EC]/92 max-w-xl leading-relaxed font-medium drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">
            {content.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto pt-1">
            <button
              type="button"
              onClick={onStartBooking}
              className="btn bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-sm px-7 py-3.5 h-auto rounded-xl glass-btn gold-border-btn"
            >
              <Calendar className="w-4 h-4 text-[#D4AF37]" strokeWidth={2.2} />
              <span>Book Your Chair</span>
            </button>

            <button
              type="button"
              onClick={onExploreCuts}
              className="btn bg-white/15 hover:bg-white/25 backdrop-blur-md text-[#FCF9EC] border border-[#FFF1A8]/55 font-bold text-sm px-6 py-3.5 h-auto rounded-xl glass-btn"
            >
              <Scissors className="w-4 h-4 text-[#FFF1A8]" strokeWidth={2.2} />
              <span>Watch Our Cuts</span>
            </button>

            <a
              href={SALON_INFO.telHref}
              className="btn bg-[#FCF9EC]/95 hover:bg-[#FCF9EC] text-[#00105B] font-bold text-sm px-5 py-3.5 h-auto rounded-xl glass-btn gold-border-btn"
            >
              <Phone className="w-4 h-4 text-[#6061B6]" strokeWidth={2.2} />
              <span>Call Salon</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[#FCF9EC]/90">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Dani Bigha, near Vayuputra Fitness Club</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FFF1A8]" />
              <span>{SALON_INFO.hours}</span>
            </span>
          </div>

          {/* Google Rating in its own space at the bottom of the hero */}
          <a
            href={SALON_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-[#D4AF37]/60 text-[#FCF9EC] text-xs font-bold tracking-wide shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>4.9 out of 5.0 on Google</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};
