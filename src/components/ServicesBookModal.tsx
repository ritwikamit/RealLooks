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

function playPageTurnSound(ctxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const duration = 0.17;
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
    // Ignore audio errors
  }
}

export const ServicesBookModal: React.FC<ServicesBookModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [flipping, setFlipping] = useState<{
    fromIdx: number;
    toIdx: number;
    dir: 1 | -1;
    key: number;
  } | null>(null);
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
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  const turnTo = (nextIdx: number, dir: 1 | -1) => {
    const clamped = Math.max(0, Math.min(maxIndex, nextIdx));
    if (clamped === pageIndex || flipping) return;
    if (soundEnabled) playPageTurnSound(audioCtxRef);
    const durationMs = isDesktop ? 760 : 640;
    setFlipping({ fromIdx: pageIndex, toIdx: clamped, dir, key: Date.now() });
    setTimeout(() => {
      setPageIndex(clamped);
      setFlipping(null);
    }, durationMs);
  };

  const goNext = () => turnTo(pageIndex + step, 1);
  const goPrev = () => turnTo(pageIndex - step, -1);

  const renderBackCover = () => (
    <div className="p-8 flex flex-col items-center justify-center text-center bg-gradient-to-l from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE] h-[450px] sm:h-[490px] relative">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#00105B]/16 via-[#00105B]/5 to-transparent"
        aria-hidden="true"
      />
      <img
        src="/images/logo.webp"
        alt="Real Looks Unisex Salon"
        className="h-24 w-auto mb-3 relative z-10"
      />
      <p className="font-script text-3xl text-[#6061B6] relative z-10">
        Look good • Feel good • Be you
      </p>
    </div>
  );

  const displayLeftIdx = flipping
    ? isDesktop
      ? flipping.dir > 0
        ? flipping.fromIdx
        : flipping.toIdx
      : flipping.dir > 0
      ? flipping.toIdx
      : flipping.fromIdx
    : pageIndex;

  const displayRightIdx = flipping
    ? flipping.dir > 0
      ? flipping.toIdx + 1
      : flipping.fromIdx + 1
    : pageIndex + 1;

  const leftPage = BOOK_PAGES[displayLeftIdx];
  const rightPage = isDesktop ? BOOK_PAGES[displayRightIdx] : undefined;

  const renderPage = (page: BookPage, num: number, side: 'left' | 'right' | 'single') => (
    <div
      className={`p-5 sm:p-8 flex flex-col justify-between h-[450px] sm:h-[490px] relative overflow-hidden ${
        side === 'left'
          ? 'bg-gradient-to-r from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE] md:border-r md:border-[#00105B]/15'
          : side === 'right'
          ? 'bg-gradient-to-l from-[#F4EED9] via-[#FCF9EC] to-[#EFE7CE]'
          : 'bg-gradient-to-r from-[#EFE7CE] via-[#FCF9EC] to-[#F4EED9]'
      }`}
    >
      {/* Realistic middle book crease shadow */}
      {side === 'left' && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#00105B]/18 via-[#00105B]/6 to-transparent"
          aria-hidden="true"
        />
      )}
      {(side === 'right' || side === 'single') && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#00105B]/16 via-[#00105B]/5 to-transparent"
          aria-hidden="true"
        />
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#6061B6] mb-1.5">
          <span>{page.partLabel ? page.partLabel : 'Real Looks Menu'}</span>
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
          transition={{ duration: 0.25 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-50 bg-[#00105B]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Real Looks Service Menu Book"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="relative w-full max-w-4xl rounded-3xl bg-[#00105B] border-2 border-[#D4AF37]/80 shadow-[0_28px_80px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Minimal Book Header */}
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

            {/* Book Body with Double-Sided 3D Middle-Crease Page Turn */}
            <div
              className="p-3 sm:p-5 bg-gradient-to-b from-[#0a1a6b] to-[#00105B]"
              style={{ perspective: '2400px' }}
            >
              <div
                className="relative grid grid-cols-1 md:grid-cols-2 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] border border-[#D4AF37]/60 bg-[#FCF9EC]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Center Book Spine Line */}
                {isDesktop && (
                  <div
                    className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#00105B]/25 z-20"
                    aria-hidden="true"
                  />
                )}

                <div className="rounded-2xl md:rounded-r-none overflow-hidden">
                  {leftPage &&
                    renderPage(leftPage, displayLeftIdx + 1, isDesktop ? 'left' : 'single')}
                </div>

                {isDesktop && (
                  <div className="rounded-r-2xl overflow-hidden">
                    {rightPage ? renderPage(rightPage, displayRightIdx + 1, 'right') : renderBackCover()}
                  </div>
                )}

                {/* Double-Sided 3D Turning Page Leaf (Desktop) */}
                {flipping && isDesktop && (
                  <motion.div
                    key={flipping.key}
                    initial={{ rotateY: 0 }}
                    animate={{ rotateY: flipping.dir > 0 ? -180 : 180 }}
                    transition={{
                      duration: 0.74,
                      ease: [0.32, 0.72, 0, 1],
                    }}
                    style={{
                      willChange: 'transform',
                      transformStyle: 'preserve-3d',
                      transformOrigin: flipping.dir > 0 ? 'left center' : 'right center',
                    }}
                    className={`pointer-events-none absolute inset-y-0 z-30 ${
                      flipping.dir > 0 ? 'left-1/2 right-0' : 'left-0 right-1/2'
                    }`}
                  >
                    {/* Front face of turning leaf */}
                    <div
                      className={`absolute inset-0 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.28)] ${
                        flipping.dir > 0 ? 'rounded-r-2xl' : 'rounded-l-2xl'
                      }`}
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    >
                      {flipping.dir > 0
                        ? BOOK_PAGES[flipping.fromIdx + 1]
                          ? renderPage(BOOK_PAGES[flipping.fromIdx + 1], flipping.fromIdx + 2, 'right')
                          : renderBackCover()
                        : renderPage(BOOK_PAGES[flipping.fromIdx], flipping.fromIdx + 1, 'left')}
                    </div>

                    {/* Back face of turning leaf (visible past 90deg) */}
                    <div
                      className={`absolute inset-0 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.28)] ${
                        flipping.dir > 0 ? 'rounded-l-2xl' : 'rounded-r-2xl'
                      }`}
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      {flipping.dir > 0
                        ? renderPage(BOOK_PAGES[flipping.toIdx], flipping.toIdx + 1, 'left')
                        : BOOK_PAGES[flipping.toIdx + 1]
                        ? renderPage(BOOK_PAGES[flipping.toIdx + 1], flipping.toIdx + 2, 'right')
                        : renderBackCover()}
                    </div>
                  </motion.div>
                )}

                {/* Smooth Hinged Page Leaf (Mobile Single-Page View) */}
                {flipping && !isDesktop && (
                  <motion.div
                    key={flipping.key}
                    initial={{
                      rotateY: flipping.dir > 0 ? 0 : -95,
                      opacity: flipping.dir > 0 ? 1 : 0.25,
                    }}
                    animate={{
                      rotateY: flipping.dir > 0 ? -95 : 0,
                      opacity: flipping.dir > 0 ? [1, 0.95, 0] : [0.25, 0.95, 1],
                    }}
                    transition={{
                      duration: 0.62,
                      ease: [0.32, 0.72, 0, 1],
                    }}
                    style={{
                      willChange: 'transform, opacity',
                      transformOrigin: 'left center',
                    }}
                    className="pointer-events-none absolute inset-0 z-30 rounded-2xl overflow-hidden shadow-[0_16px_44px_rgba(0,0,0,0.35)]"
                  >
                    {flipping.dir > 0
                      ? renderPage(BOOK_PAGES[flipping.fromIdx], flipping.fromIdx + 1, 'single')
                      : renderPage(BOOK_PAGES[flipping.toIdx], flipping.toIdx + 1, 'single')}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Minimal Controls */}
            <div className="px-4 sm:px-6 py-3 bg-[#00105B] border-t border-[#D4AF37]/35 flex items-center justify-between">
              <button
                type="button"
                onClick={goPrev}
                disabled={pageIndex === 0 || !!flipping}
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
                disabled={pageIndex >= maxIndex || !!flipping}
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
