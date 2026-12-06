import React, { useState } from 'react';
import { REEL_VIDEOS, GALLERY_ITEMS } from '../data/salonData';
import { ReelVideoCard } from './ReelVideoCard';
import { BlurReveal } from './BlurReveal';

interface GallerySectionProps {
  mode: 'cuts' | 'ambience';
}

const CUT_TABS = [
  { id: 'all', label: 'All Videos' },
  { id: 'hair', label: 'Haircuts & Styling' },
  { id: 'grooming', label: 'Beard & Fade' },
  { id: 'bridal', label: 'Bridal Makeup' },
];

const AMBIENCE_TABS = [
  { id: 'all', label: 'All Photos' },
  { id: 'ambience', label: 'Studio Ambience' },
  { id: 'spaces', label: 'Makeup, Spa & Lounge' },
];

export const GallerySection: React.FC<GallerySectionProps> = ({ mode }) => {
  const [filter, setFilter] = useState<string>('all');

  const allReels = REEL_VIDEOS.filter((reel) => reel.id !== 'reel-feature');
  const filteredReels =
    filter === 'all' ? allReels : allReels.filter((r) => r.category === filter);

  const filteredPhotos = GALLERY_ITEMS.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'ambience') return item.category === 'ambience';
    return item.category !== 'ambience';
  });

  const tabs = mode === 'cuts' ? CUT_TABS : AMBIENCE_TABS;

  return (
    <section id={mode} className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      <BlurReveal className="text-center max-w-2xl mx-auto mb-10">
        <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
          {mode === 'cuts' ? 'Real people, real confidence' : 'Calm, clean & welcoming'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
          {mode === 'cuts' ? 'Cuts, Fades & Bridal Reels' : 'Our Studio Ambience'}
          <span className="sr-only"> — Best Salon in Aurangabad, Bihar</span>
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#00105B]/70">
          {mode === 'cuts'
            ? 'Every clip is from our actual chairs in Dani Bigha. Videos play automatically when they come on screen.'
            : 'Real photographs of our styling floor, private bridal room, wash zone, and waiting lounge.'}
        </p>

        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#00105B] text-[#FCF9EC] gold-border-btn'
                  : 'glass-surface text-[#00105B]/80 hover:bg-[#C9B5E0]/45'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </BlurReveal>

      {mode === 'cuts' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReels.map((reel) => (
            <ReelVideoCard key={reel.id} reel={reel} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhotos.map((item) => (
            <article
              key={item.id}
              className="relative rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(0,16,91,0.1)] aspect-[4/3] group"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00105B]/85 via-[#00105B]/20 to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-[#FCF9EC]">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#C9B5E0]/90 text-[#00105B] text-[10px] font-bold uppercase mb-1">
                  {item.categoryLabel}
                </span>
                <h3 className="text-sm font-bold">{item.title}</h3>
                {item.description && (
                  <p className="text-xs text-[#FCF9EC]/80 mt-0.5 line-clamp-1">
                    {item.description}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
