import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ReelItem } from '../types';

interface ReelVideoCardProps {
  reel: ReelItem;
  className?: string;
}

const REEL_UNMUTE_EVENT = 'reel-unmute';

export const ReelVideoCard: React.FC<ReelVideoCardProps> = ({ reel, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(false);

  const posterUrl =
    reel.posterUrl ||
    (reel.videoUrl.startsWith('/videos/')
      ? reel.videoUrl.replace('/videos/', '/videos/posters/').replace('.mp4', '.webp')
      : undefined);

  const isLandscape = reel.orientation === 'landscape';

  useEffect(() => {
    const onOtherUnmute = (e: Event) => {
      const unmutedId = (e as CustomEvent<string>).detail;
      if (unmutedId !== reel.id && videoRef.current) {
        videoRef.current.muted = true;
        setIsMuted(true);
      }
    };
    window.addEventListener(REEL_UNMUTE_EVENT, onOtherUnmute);
    return () => window.removeEventListener(REEL_UNMUTE_EVENT, onOtherUnmute);
  }, [reel.id]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '80px' }
    );
    preloadObserver.observe(el);

    const playObserver = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.4 }
    );
    playObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const next = !isMuted;
    video.muted = next;
    setIsMuted(next);
    if (!next) {
      window.dispatchEvent(new CustomEvent(REEL_UNMUTE_EVENT, { detail: reel.id }));
    }
  };

  return (
    <article
      ref={containerRef}
      className={`relative rounded-2xl overflow-hidden border border-[#C9B5E0]/45 shadow-[0_14px_34px_rgba(0,16,91,0.12)] bg-[#00105B] w-full ${
        isLandscape
          ? 'max-w-[340px] sm:max-w-[380px] aspect-video'
          : 'max-w-[270px] sm:max-w-[300px] aspect-[9/12] max-h-[380px]'
      } mx-auto group ${className}`}
    >
      <video
        ref={videoRef}
        src={shouldLoad ? reel.videoUrl : undefined}
        poster={posterUrl}
        muted={isMuted}
        loop
        playsInline
        preload={shouldLoad ? 'auto' : 'none'}
        className="w-full h-full object-cover"
      />

      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#00105B]/90 via-[#00105B]/45 to-transparent pointer-events-none" />

      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? `Unmute ${reel.title}` : `Mute ${reel.title}`}
        title={isMuted ? 'Unmute video' : 'Mute video'}
        className="absolute top-3 right-3 z-10 w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-[#FCF9EC]/85 backdrop-blur-md border border-[#D4AF37]/60 text-[#00105B] flex items-center justify-center cursor-pointer hover:bg-[#C9B5E0] transition-colors shadow-sm"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4" strokeWidth={2} />
        ) : (
          <Volume2 className="w-4 h-4 text-[#6061B6]" strokeWidth={2} />
        )}
      </button>

      <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
        <span className="inline-block px-2 py-0.5 rounded-md bg-[#C9B5E0]/90 backdrop-blur-sm text-[#00105B] text-[10px] font-bold uppercase tracking-wider mb-1">
          {reel.categoryLabel}
        </span>
        <h3 className="text-sm font-bold text-[#FCF9EC] leading-snug">
          {reel.title}
        </h3>
        <p className="text-[11px] text-[#FCF9EC]/80 mt-0.5 line-clamp-2 leading-relaxed">
          {reel.description}
        </p>
      </div>
    </article>
  );
};
