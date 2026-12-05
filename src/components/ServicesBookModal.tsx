import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { SERVICE_BOOK_CHAPTERS } from '../data/salonData';

interface ServicesBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookService?: () => void;
}

interface BookPage {
  id: string;
  chapterTitle: string;
  subtitle: string;
  partLabel?: string;
  note?: string;
  items: string[];
}

// Split any long section (>10 items) so every page fits cleanly without scrolling
const BOOK_PAGES: BookPage[] = SERVICE_BOOK_CHAPTERS.flatMap((ch) => {
  if (ch.items.length <= 10) {
    return [
      {
        id: ch.id,
        chapterTitle: ch.title,
        subtitle: ch.subtitle,
        note: ch.note,
        items: ch.items,
      },
    ];
  }
  const mid = Math.ceil(ch.items.length / 2);
  return [
    {
      id: `${ch.id}-1`,
      chapterTitle: ch.title,
      subtitle: ch.subtitle,
      partLabel: 'Part I',
      note: ch.note,
      items: ch.items.slice(0, mid),
    },
    {
      id: `${ch.id}-2`,
      chapterTitle: ch.title,
      subtitle: ch.subtitle,
      partLabel: 'Part II',
      note: ch.note,
      items: ch.items.slice(mid),
    },
  ];
});

/** Synthesize a crisp paper page-turn sound via Web Audio API. */
function playPageTurnSound(ctxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const duration = 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.28;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + duration);
    filter.Q.value = 1.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore audio errors if blocked
  }
}

export const ServicesBookModal: React.FC<ServicesBookModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Desktop shows 2-page spread; mobile shows 1 dedicated page at a time
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const step = isDesktop ? 2 : 1;
  const maxIndex = Math.max(0, BOOK_PAGES.length - step);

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
    const clamped = Math.max(0, Math.min(maxIndex, nextIdx));
    if (clamped === pageIndex) return;
    setDirection(dir);
    setPageIndex(clamped);
    if (soundEnabled) playPageTurnSound(audioCtxRef);
  };

  const goNext = () => turnTo(pageIndex + step, 1);
  const goPrev = () => turnTo(pageIndex - step, -1);

  const leftPage = BOOK_PAGES[pageIndex];
  const rightPage = isDesktop ? BOOK_PAGES[pageIndex + 1] : undefined;

  const renderPage = (page: BookPage, num: number, side: 'left' | 'right' | 'single') => (
    <div
      className={`p-5 sm:p-8 flex flex-col justify-between min-h-[430px] sm:min-h-[480px] relative overflow-hidden ${
        side === 'left'
          ? 'bg-gradient-to-r from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE] md:border-r md:border-[#00105B]/15'
          : side === 'right'
          ? 'bg-gradient-to-l from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE]'
          : 'bg-gradient-to-b from-[#FCF9EC] to-[#F4EED9]'
      }`}
    >
      {/* Realistic middle book crease shadow */}
      {side === 'left' && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#00105B]/15 via-[#00105B]/5 to-transparent"
          aria-hidden="true"
        />
      )}
      {side === 'right' && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#00105B]/15 via-[#00105B]/5 to-transparent"
          aria-hidden="true"
        />
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#6061B6] mb-1.5">
          <span>{page.partLabel ? `${page.partLabel}` : 'Real Looks Menu'}</span>
          <span>Page {num}</span>
        </div>

        <h3 className="font-luxury text-2xl sm:text-[1.7rem] font-bold text-[#00105B] leading-tight">
          {page.chapterTitle}
        </h3>
        <p className="font-script text-xl text-[#6061B6] mt-0.5">{page.subtitle}</p>

        <div className="h-[1px] bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/40 to-transparent my-3" />

        <ul className="space-y-2">
          {page.items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-baseline justify-between gap-2 text-xs sm:text-sm text-[#00105B] border-b border-dashed border-[#00105B]/12 pb-1.5"
            >
              <span className="font-semibold">{item}</span>
              <span className="text-[11px] font-medium text-[#6061B6] whitespace-nowrap">
                Enquire
              </span>
            </li>
          ))}
        </ul>

        {page.note && (
          <p className="mt-3 text-[11px] font-semibold text-[#6061B6] italic">* {page.note}</p>
        )}
      </div>

      <div className="relative z-10 pt-3 flex items-center justify-between text-[10px] font-semibold text-[#00105B]/45">
        <span>Look good • Feel good • Be you</span>
        <span>
          {num} / {BOOK_PAGES.length}
        </span>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#00105B]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Real Looks Service Menu Book"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-3xl bg-[#00105B] border-2 border-[#D4AF37]/80 shadow-[0_28px_80px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Minimal Book Cover Header */}
            <div className="px-4 sm:px-6 py-3 bg-[#00105B] border-b border-[#D4AF37]/35 flex items-center justify-between">
              <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#FCF9EC] tracking-wide">
                Service Menu
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? 'Mute page turn sound' : 'Unmute page turn sound'}
                  className="btn btn-xs btn-square bg-white/10 hover:bg-white/20 text-[#FCF9EC] border-0 rounded-lg"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close service menu"
                  className="btn btn-xs btn-square bg-white/10 hover:bg-white/20 text-[#FCF9EC] border-0 rounded-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Realistic Book Spread with Middle Crease & 3D Page Flip */}
            <div
              className="p-3 sm:p-5 bg-gradient-to-b from-[#0a1a6b] to-[#00105B]"
              style={{ perspective: '1800px' }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={pageIndex}
                  initial={{
                    opacity: 0.35,
                    rotateY: direction > 0 ? 32 : -32,
                    scale: 0.98,
                  }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={{
                    opacity: 0.35,
                    rotateY: direction > 0 ? -32 : 32,
                    scale: 0.98,
                  }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformStyle: 'preserve-3d',
                    transformOrigin: direction > 0 ? 'left center' : 'right center',
                  }}
                  className="relative grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] border border-[#D4AF37]/60 bg-[#FCF9EC]"
                >
                  {/* Center Book Spine Line on Desktop */}
                  {isDesktop && (
                    <div
                      className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#00105B]/20 z-20"
                      aria-hidden="true"
                    />
                  )}

                  {leftPage &&
                    renderPage(leftPage, pageIndex + 1, isDesktop ? 'left' : 'single')}

                  {isDesktop &&
                    (rightPage ? (
                      renderPage(rightPage, pageIndex + 2, 'right')
                    ) : (
                      <div className="p-8 flex flex-col items-center justify-center text-center bg-gradient-to-l from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE] min-h-[480px]">
                        <img
                          src="/images/logo.webp"
                          alt="Real Looks Unisex Salon"
                          className="h-24 w-auto mb-3"
                        />
                        <p className="font-script text-3xl text-[#6061B6]">
                          Look good • Feel good • Be you
                        </p>
                      </div>
                    ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Clean Minimal Page Turn Bar */}
            <div className="px-4 sm:px-6 py-3 bg-[#00105B] border-t border-[#D4AF37]/35 flex items-center justify-between">
              <button
                type="button"
                onClick={goPrev}
                disabled={pageIndex === 0}
                className="btn btn-sm bg-white/12 hover:bg-white/25 disabled:opacity-35 text-[#FCF9EC] border border-white/20 rounded-xl"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <span className="text-xs font-semibold text-[#C9B5E0]">
                {isDesktop
                  ? `Pages ${pageIndex + 1}–${Math.min(pageIndex + 2, BOOK_PAGES.length)} of ${BOOK_PAGES.length}`
                  : `Page ${pageIndex + 1} of ${BOOK_PAGES.length}`}
              </span>

              <button
                type="button"
                onClick={goNext}
                disabled={pageIndex >= maxIndex}
                className="btn btn-sm bg-white/12 hover:bg-white/25 disabled:opacity-35 text-[#FCF9EC] border border-white/20 rounded-xl"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
