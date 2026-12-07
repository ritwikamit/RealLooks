import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';

export type LegalDocType = 'privacy' | 'terms' | 'cookies';

interface LegalPageProps {
  type: LegalDocType;
  onBack: () => void;
}

const LEGAL_CONTENT: Record<
  LegalDocType,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Real Looks Unisex Salon handles your enquiry details',
    sections: [
      {
        heading: 'Information You Share',
        body: 'When you fill out the booking or enquiry form, we ask for your name, mobile number, preferred service, date, and time. This website is static, so your form details are sent directly to our WhatsApp desk when you tap Send, not stored on external third-party servers.',
      },
      {
        heading: 'How We Use It',
        body: 'We only use your details to confirm your appointment slot, answer service or pricing questions, and prepare for your visit at our Dani Bigha studio.',
      },
      {
        heading: 'Contact & Questions',
        body: `You can reach ${SALON_INFO.name} via WhatsApp, by calling the studio, or visiting us in Dani Bigha, Aurangabad, Bihar.`,
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Simple guidelines for appointments and salon visits',
    sections: [
      {
        heading: 'Appointments & Walk-Ins',
        body: 'Online booking requests are confirmed via WhatsApp or phone call based on chair availability. Walk-ins are always welcome whenever a stylist is free.',
      },
      {
        heading: 'Service Pricing',
        body: 'Treatment prices (especially Keratin, Hair Botox, Nanoplastia, Hair Smoothening, and Bridal packages) depend on hair length, density, and consultation. Use the Service Menu or WhatsApp to enquire before your session.',
      },
      {
        heading: 'Studio Hours',
        body: `We are open 7 days a week from 9:00 AM to 9:00 PM at ${SALON_INFO.shortAddress}.`,
      },
    ],
  },
  cookies: {
    title: 'Cookies Policy',
    subtitle: 'Minimal, privacy-first browser storage',
    sections: [
      {
        heading: 'What We Store',
        body: 'We use a single local browser storage entry (rl_cookie_consent) to remember your cookie choice so the banner does not bother you again.',
      },
      {
        heading: 'No Ad Trackers',
        body: 'We do not run third-party advertising cookies or cross-site tracking scripts on this website.',
      },
      {
        heading: 'Managing Cookies',
        body: 'You can clear site data or block cookies anytime from your browser settings.',
      },
    ],
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ type, onBack }) => {
  const doc = LEGAL_CONTENT[type];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="glass-cream rounded-3xl p-6 sm:p-10 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-sm bg-white/85 hover:bg-[#C9B5E0]/50 text-[#00105B] border border-[#00105B]/10 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div>
          <p className="font-script text-3xl text-[#6061B6]">Real Looks Unisex Salon</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] mt-1">
            {doc.title}
            <span className="sr-only"> — Real Looks Unisex Salon, Best Salon in Aurangabad, Bihar</span>
          </h1>
          <p className="text-sm text-[#00105B]/70 mt-1">{doc.subtitle}</p>
        </div>

        <div className="space-y-4 pt-2">
          {doc.sections.map((sec, idx) => (
            <div key={idx} className="glass-surface rounded-2xl p-5 space-y-1.5">
              <h2 className="text-base font-bold text-[#00105B]">{sec.heading}</h2>
              <p className="text-xs sm:text-sm text-[#00105B]/80 leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
