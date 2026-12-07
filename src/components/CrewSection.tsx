import React from 'react';
import { Calendar } from 'lucide-react';
import { STYLISTS } from '../data/salonData';
import { BlurReveal } from './BlurReveal';

interface CrewSectionProps {
  onBookWithStylist: (stylistId: string) => void;
}

export const CrewSection: React.FC<CrewSectionProps> = ({ onBookWithStylist }) => {
  const crewMembers = STYLISTS.filter((s) => s.id !== 'any');

  return (
    <section id="crew" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      <BlurReveal className="text-center max-w-2xl mx-auto mb-10">
        <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
          The people behind every smile
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
          Meet Our Salon Crew
          <span className="sr-only"> — Best Salon in Aurangabad, Bihar</span>
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#00105B]/70">
          Friendly specialists in Dani Bigha who listen first, take their time, and know their craft.
        </p>
      </BlurReveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {crewMembers.map((member) => (
          <article
            key={member.id}
            className="glass-surface rounded-3xl overflow-hidden shadow-[0_14px_34px_rgba(0,16,91,0.1)] border border-[#D4AF37]/45 flex flex-col group"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#00105B]/5">
              <img
                src={member.avatar}
                alt={`${member.name} — ${member.role} at Real Looks Unisex Salon`}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#00105B]/90 via-[#00105B]/45 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-[#FCF9EC]">
                <h2 className="text-xl font-extrabold leading-tight">{member.name}</h2>
                <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mt-0.5">
                  {member.role}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 bg-[#FCF9EC]/75">
              <p className="text-xs sm:text-sm text-[#00105B]/80 leading-relaxed">
                {member.bio}
              </p>

              <button
                type="button"
                onClick={() => onBookWithStylist(member.id)}
                className="btn h-10 min-h-10 w-full bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase tracking-wider rounded-xl glass-btn gold-border-btn"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Book with {member.name}</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
