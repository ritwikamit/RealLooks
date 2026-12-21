import React from 'react';
import { Calendar } from 'lucide-react';
import { useCms } from '../cms/CmsContext';
import { BlurReveal } from './BlurReveal';

interface CrewSectionProps {
  onBookWithStylist: (stylistId: string) => void;
}

export const CrewSection: React.FC<CrewSectionProps> = ({ onBookWithStylist }) => {
  const { content } = useCms();
  const crewMembers = content.stylists.filter((s) => s.id !== 'any');

  return (
    <section id="crew" className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto scroll-mt-20">
      <BlurReveal className="text-center max-w-2xl mx-auto mb-8">
        <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
          The people behind every smile
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
          Meet Our Salon Crew
          <span className="sr-only"> — Best Salon in Aurangabad, Bihar</span>
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#00105B]/70">
          Friendly specialists in Dani Bigha who listen first, take their time, and know their craft.
        </p>
      </BlurReveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {crewMembers.map((member) => (
          <article
            key={member.id}
            className="glass-surface rounded-2xl overflow-hidden shadow-[0_12px_28px_rgba(0,16,91,0.1)] border border-[#D4AF37]/45 w-full max-w-[290px] sm:max-w-none mx-auto flex flex-col group"
          >
            <div className="relative aspect-[10/11] w-full overflow-hidden bg-[#00105B]/5">
              <img
                src={member.avatar}
                alt={`${member.name} — ${member.role} at Real Looks Unisex Salon`}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00105B]/92 via-[#00105B]/45 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 text-[#FCF9EC]">
                <h2 className="text-base font-extrabold leading-tight">{member.name}</h2>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#D4AF37] mt-0.5 leading-snug">
                  {member.role}
                </p>
              </div>
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between gap-3 bg-[#FCF9EC]/80">
              <p className="text-xs text-[#00105B]/80 leading-relaxed">
                {member.bio}
              </p>

              <button
                type="button"
                onClick={() => onBookWithStylist(member.id)}
                className="btn h-9 min-h-9 w-full bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-[11px] uppercase tracking-wider rounded-xl glass-btn gold-border-btn"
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
