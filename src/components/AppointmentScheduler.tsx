import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Phone, CheckCircle2, MapPin, User } from 'lucide-react';
import { SERVICES, TIME_SLOTS, SALON_INFO, buildWhatsAppUrl } from '../data/salonData';
import { useCms } from '../cms/CmsContext';
import { BookingRequest, ServiceItem, Stylist } from '../types';
import { WhatsAppIcon } from './WhatsAppIcon';

interface AppointmentSchedulerProps {
  initialServiceId?: string | null;
  initialStylistId?: string | null;
  onBookingSuccess?: (booking: BookingRequest) => void;
}

export const AppointmentScheduler: React.FC<AppointmentSchedulerProps> = ({
  initialServiceId,
  initialStylistId,
  onBookingSuccess,
}) => {
  const { content } = useCms();
  const stylistsList = content.stylists;
  const [selectedService, setSelectedService] = useState<ServiceItem>(SERVICES[0]);
  const [selectedStylist, setSelectedStylist] = useState<Stylist>(stylistsList[0]);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const todayStr = today.toISOString().split('T')[0];
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTime, setSelectedTime] = useState<string>('11:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState<BookingRequest | null>(null);

  useEffect(() => {
    if (initialServiceId) {
      const found = SERVICES.find((s) => s.id === initialServiceId);
      if (found) setSelectedService(found);
    }
  }, [initialServiceId]);

  useEffect(() => {
    if (initialStylistId) {
      const found = stylistsList.find((st) => st.id === initialStylistId);
      if (found) setSelectedStylist(found);
    } else {
      setSelectedStylist(stylistsList[0]);
    }
  }, [initialStylistId, stylistsList]);

  const buildBookingMessage = (booking: BookingRequest) =>
    `Hello Real Looks Unisex Salon! I'd like to book an appointment:\n\n` +
    `• Service: ${booking.serviceName} (${booking.servicePrice ? `₹${booking.servicePrice}` : 'Enquire for Pricing'})\n` +
    (booking.stylistId !== 'any' ? `• Preferred Crew: ${booking.stylistName}\n` : '') +
    `• Date: ${booking.date}\n` +
    `• Time: ${booking.time}\n` +
    `• Name: ${booking.customerName}\n` +
    `• Mobile: ${booking.phone}\n` +
    `• Ref: ${booking.id}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = customerPhone.replace(/[\s-]/g, '');
    if (!customerName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setFormError('');

    const booking: BookingRequest = {
      id: `RL-${Math.floor(100000 + Math.random() * 900000)}`,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDuration: selectedService.durationMinutes,
      stylistId: selectedStylist.id,
      stylistName: selectedStylist.name,
      date: selectedDate,
      time: selectedTime,
      customerName: customerName.trim(),
      phone: cleanPhone,
      status: 'REQUESTED',
      createdAt: new Date().toISOString(),
    };

    setSubmitted(booking);
    onBookingSuccess?.(booking);

    try {
      fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(booking),
      }).catch(() => {});
    } catch {
      // Ignore tracking errors
    }

    const waUrl = buildWhatsAppUrl(buildBookingMessage(booking));
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = waUrl;
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (submitted) {
    return (
      <div className="glass-mint rounded-2xl p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#00105B] border border-[#D4AF37]/80 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-6 h-6 text-[#D4AF37]" />
        </div>
        <div>
          <span className="inline-block px-3 py-0.5 rounded-md bg-white/80 text-[#00105B] text-xs font-bold">
            Ref: {submitted.id}
          </span>
          <h3 className="text-xl font-extrabold text-[#00105B] mt-2">
            Redirecting to WhatsApp...
          </h3>
          <p className="text-sm text-[#00105B]/75 mt-1">
            {submitted.serviceName} • {submitted.date} at {submitted.time}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <a
            href={buildWhatsAppUrl(buildBookingMessage(submitted))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase rounded-xl glass-btn gold-border-btn px-5"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#D4AF37]" />
            <span>Open WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="btn glass-surface text-[#00105B] font-bold text-xs uppercase rounded-xl glass-btn px-5"
          >
            Edit Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="form-control w-full">
          <span className="label-text text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1 block">
            Your Name *
          </span>
          <input
            type="text"
            required
            placeholder="e.g. Aman Kumar"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="input input-bordered w-full bg-white/90 border border-[#00105B]/15 rounded-xl text-sm font-medium text-[#00105B]"
          />
        </label>

        <label className="form-control w-full">
          <span className="label-text text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1 block">
            Mobile Number *
          </span>
          <input
            type="tel"
            required
            inputMode="numeric"
            placeholder="10-digit mobile number"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="input input-bordered w-full bg-white/90 border border-[#00105B]/15 rounded-xl text-sm font-medium text-[#00105B]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="form-control w-full block">
          <span className="label-text text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#6061B6]" />
            <span>Service</span>
          </span>
          <select
            value={selectedService.id}
            onChange={(e) => {
              const found = SERVICES.find((s) => s.id === e.target.value);
              if (found) setSelectedService(found);
            }}
            className="select select-bordered w-full bg-white/90 border border-[#00105B]/15 rounded-xl text-sm font-semibold text-[#00105B]"
          >
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.priceLabel || 'Enquire for Pricing'})
              </option>
            ))}
          </select>
        </label>

        <label className="form-control w-full block">
          <span className="label-text text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#6061B6]" />
            <span>Preferred Crew (Optional)</span>
          </span>
          <select
            value={selectedStylist.id}
            onChange={(e) => {
              const found = stylistsList.find((st) => st.id === e.target.value);
              if (found) setSelectedStylist(found);
            }}
            className="select select-bordered w-full bg-white/90 border border-[#00105B]/15 rounded-xl text-sm font-semibold text-[#00105B]"
          >
            {stylistsList.map((st) => (
              <option key={st.id} value={st.id}>
                {st.id === 'any' ? st.name : `${st.name} (${st.role})`}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1.5 block">
            Date
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedDate === todayStr
                  ? 'bg-[#00105B] text-[#FCF9EC] gold-border-btn'
                  : 'bg-white/85 text-[#00105B] border border-[#00105B]/15 hover:bg-[#C9B5E0]/45'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(tomorrowStr)}
              className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedDate === tomorrowStr
                  ? 'bg-[#00105B] text-[#FCF9EC] gold-border-btn'
                  : 'bg-white/85 text-[#00105B] border border-[#00105B]/15 hover:bg-[#C9B5E0]/45'
              }`}
            >
              Tomorrow
            </button>
            <input
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              aria-label="Pick custom date"
              className="h-10 px-2 rounded-xl bg-white/85 border border-[#00105B]/15 text-[11px] font-semibold text-[#00105B]"
            />
          </div>
        </div>

        <label className="form-control w-full">
          <span className="label-text text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#6061B6]" />
            <span>Preferred Time</span>
          </span>
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="select select-bordered h-10 min-h-10 w-full bg-white/90 border border-[#00105B]/15 rounded-xl text-sm font-semibold text-[#00105B]"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot.time} value={slot.time}>
                {slot.time}
              </option>
            ))}
          </select>
        </label>
      </div>

      {formError && (
        <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {formError}
        </p>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#00105B]/10">
        <div className="text-xs font-semibold text-[#00105B]/70 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#6061B6] shrink-0" />
          <span>{SALON_INFO.shortAddress}</span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <a
            href={SALON_INFO.telHref}
            className="btn h-11 min-h-11 bg-[#FCF9EC] hover:bg-[#C9B5E0] text-[#00105B] font-bold text-xs uppercase rounded-xl glass-btn gold-border-btn px-4"
          >
            <Phone className="w-3.5 h-3.5 text-[#6061B6]" />
            <span>Call</span>
          </a>
          <button
            type="submit"
            className="btn h-11 min-h-11 flex-1 sm:flex-initial bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase tracking-wider rounded-xl glass-btn gold-border-btn px-5"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#D4AF37]" />
            <span>Book on WhatsApp</span>
          </button>
        </div>
      </div>
    </form>
  );
};
