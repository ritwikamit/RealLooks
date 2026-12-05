import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, BookOpen, Volume2, VolumeX, Calendar } from 'lucide-react';
import { SERVICE_BOOK_CHAPTERS } from '../data/salonData';

interface ServicesBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookService: () => void;
}

/** Synthesize a soft paper page-turn rustle using Web Audio API (no external audio file). */
function playPageTurnSound(ctxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const duration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore audio errors when browser blocks autoplay
  }
}

export const ServicesBookModal: React.FC<ServicesBookModalProps> = ({
  isOpen,
  onClose,
  onBookService,
}) => {
  // Desktop shows 2 chapters per spread (7 spreads); mobile shows 1 chapter at a time (14 pages)
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const totalSpreads = Math.ceil(SERVICE_BOOK_CHAPTERS.length / 2);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  });

  const turnTo = (nextIdx: number, dir: 1 | -1) => {
    if (nextIdx < 0 || nextIdx >= totalSpreads) return;
    setDirection(dir);
    setSpreadIndex(nextIdx);
    if (soundEnabled) playPageTurnSound(audioCtxRef);
  };

  const goNext = () => turnTo(spreadIndex + 1, 1);
  const goPrev = () => turnTo(spreadIndex - 1, -1);

  const leftChapter = SERVICE_BOOK_CHAPTERS[spreadIndex * 2];
  const rightChapter = SERVICE_BOOK_CHAPTERS[spreadIndex * 2 + 1];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#00105B]/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Real Looks Service Menu Book"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#00105B] border-2 border-[#D4AF37]/80 shadow-[0_28px_80px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            {/* Book Top Header */}
            <div className="px-4 sm:px-7 py-3.5 bg-[#00105B] border-b border-[#D4AF37]/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#6061B6] border border-[#D4AF37]/70 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-[#FCF9EC]" />
                </div>
                <div>
                  <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#FCF9EC] tracking-wide">
                    Real Looks Service Menu
                  </h2>
                  <p className="text-[11px] text-[#C9B5E0]">
                    Spread {spreadIndex + 1} of {totalSpreads} • Enquire for exact pricing
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? 'Mute page turn sound' : 'Unmute page turn sound'}
                  title={soundEnabled ? 'Page sound on' : 'Page sound off'}
                  className="btn btn-sm btn-square bg-white/10 hover:bg-white/20 text-[#FCF9EC] border border-white/20 rounded-xl"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-[#D4AF37]" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close service menu"
                  className="btn btn-sm btn-square bg-white/10 hover:bg-white/20 text-[#FCF9EC] border border-white/20 rounded-xl"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chapter Quick Tabs */}
            <div className="px-4 sm:px-6 py-2 bg-[#00105B]/90 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto">
              {Array.from({ length: totalSpreads }).map((_, idx) => {
                const ch = SERVICE_BOOK_CHAPTERS[idx * 2];
                const active = idx === spreadIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => turnTo(idx, idx > spreadIndex ? 1 : -1)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#00105B] font-bold'
                        : 'bg-white/10 text-[#FCF9EC]/80 hover:bg-white/20'
                    }`}
                  >
                    {idx * 2 + 1}–{Math.min(idx * 2 + 2, SERVICE_BOOK_CHAPTERS.length)}. {ch.title.split('&')[0].trim()}
                  </button>
                );
              })}
            </div>

            {/* Realistic Open Book Spread */}
            <div
              className="flex-1 overflow-y-auto p-3 sm:p-6 bg-gradient-to-b from-[#0a1a6b] to-[#00105B]"
              style={{ perspective: '1600px' }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={spreadIndex}
                  initial={{
                    opacity: 0,
                    rotateY: direction > 0 ? 18 : -18,
                    x: direction > 0 ? 24 : -24,
                  }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{
                    opacity: 0,
                    rotateY: direction > 0 ? -18 : 18,
                    x: direction > 0 ? -24 : 24,
                  }}
                  transition={{ duration: 0.34, ease: 'easeOut' }}
                  className="grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.4)] border border-[#D4AF37]/50 bg-[#FCF9EC]"
                >
                  {/* Left Page */}
                  {leftChapter && (
                    <div className="p-5 sm:p-8 flex flex-col justify-between bg-gradient-to-r from-[#F6F1DF] via-[#FCF9EC] to-[#EFE8D1] md:border-r md:border-[#00105B]/15 relative">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-[#6061B6] mb-2">
                          <span>Chapter {leftChapter.chapterNumber}</span>
                          <span>Real Looks</span>
                        </div>
                        <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#00105B] leading-tight">
                          {leftChapter.title}
                        </h3>
                        <p className="font-script text-xl text-[#6061B6] mt-0.5">
                          {leftChapter.subtitle}
                        </p>
                        <div className="h-[1px] bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/40 to-transparent my-3.5" />

                        <ul className="space-y-2">
                          {leftChapter.items.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-baseline justify-between gap-3 text-xs sm:text-sm text-[#00105B] border-b border-dashed border-[#00105B]/12 pb-1.5"
                            >
                              <span className="font-semibold">{item}</span>
                              <span className="text-[11px] font-medium text-[#6061B6] whitespace-nowrap">
                                Enquire
                              </span>
                            </li>
                          ))}
                        </ul>

                        {leftChapter.note && (
                          <p className="mt-3 text-[11px] font-semibold text-[#6061B6] italic">
                            * {leftChapter.note}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 mt-4 flex items-center justify-between text-[11px] font-bold text-[#00105B]/50">
                        <span>Page {leftChapter.chapterNumber}</span>
                        <span>Look good • Feel good • Be you</span>
                      </div>
                    </div>
                  )}

                  {/* Right Page */}
                  {rightChapter ? (
                    <div className="p-5 sm:p-8 flex flex-col justify-between bg-gradient-to-l from-[#F6F1DF] via-[#FCF9EC] to-[#EFE8D1] border-t md:border-t-0 border-[#00105B]/15 relative">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-[#6061B6] mb-2">
                          <span>Chapter {rightChapter.chapterNumber}</span>
                          <span>Dani Bigha</span>
                        </div>
                        <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#00105B] leading-tight">
                          {rightChapter.title}
                        </h3>
                        <p className="font-script text-xl text-[#6061B6] mt-0.5">
                          {rightChapter.subtitle}
                        </p>
                        <div className="h-[1px] bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/40 to-transparent my-3.5" />

                        <ul className="space-y-2">
                          {rightChapter.items.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-baseline justify-between gap-3 text-xs sm:text-sm text-[#00105B] border-b border-dashed border-[#00105B]/12 pb-1.5"
                            >
                              <span className="font-semibold">{item}</span>
                              <span className="text-[11px] font-medium text-[#6061B6] whitespace-nowrap">
                                Enquire
                              </span>
                            </li>
                          ))}
                        </ul>

                        {rightChapter.note && (
                          <p className="mt-3 text-[11px] font-semibold text-[#6061B6] italic">
                            * {rightChapter.note}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 mt-4 flex items-center justify-between text-[11px] font-bold text-[#00105B]/50">
                        <span>Open 9 AM – 9 PM</span>
                        <span>Page {rightChapter.chapterNumber}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 flex flex-col items-center justify-center text-center bg-[#FCF9EC]">
                      <img src="/images/logo.webp" alt="Real Looks" className="h-24 w-auto mb-4" />
                      <p className="font-script text-2xl text-[#6061B6]">Look good • Feel good • Be you</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Book Bottom Controls */}
            <div className="px-4 sm:px-7 py-3.5 bg-[#00105B] border-t border-[#D4AF37]/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={spreadIndex === 0}
                  className="btn btn-sm bg-white/12 hover:bg-white/25 disabled:opacity-35 text-[#FCF9EC] border border-white/20 rounded-xl"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev Page</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={spreadIndex >= totalSpreads - 1}
                  className="btn btn-sm bg-white/12 hover:bg-white/25 disabled:opacity-35 text-[#FCF9EC] border border-white/20 rounded-xl"
                >
                  <span>Next Page</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookService();
                }}
                className="btn btn-sm bg-[#6061B6] hover:bg-[#7273c9] text-[#FCF9EC] font-bold text-xs uppercase rounded-xl gold-border-btn px-5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Book / Enquire Pricing</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
