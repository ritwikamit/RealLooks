import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Wand2, RefreshCw, ExternalLink, Printer, Trash2, Check } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';
import {
  ReviewLang,
  ReviewCategory,
  ReviewDetailLevel,
  REVIEW_CATEGORIES,
  generateRandomHumanReview,
  getRecentReviews,
  rememberReview,
  isTooSimilar,
  devanagariToLatin,
  mergeSpeechChunks,
  copyToClipboardRobust,
} from '../utils/reviewEngine';
import { BlurReveal } from './BlurReveal';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const DETAIL_CYCLE: ReviewDetailLevel[] = ['lazy', 'medium', 'detailed'];

export const ReviewUsSection: React.FC = () => {
  const [lang, setLang] = useState<ReviewLang>('hi');
  const [category, setCategory] = useState<ReviewCategory>('all');
  const [reviewText, setReviewText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [showStandee, setShowStandee] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const typewriterRef = useRef<number | null>(null);
  const committedRef = useRef('');
  const detailStepRef = useRef<number>(Math.floor(Math.random() * 3));

  useEffect(() => {
    committedRef.current = reviewText;
  }, [reviewText]);

  useEffect(() => {
    return () => {
      if (typewriterRef.current) window.clearInterval(typewriterRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  const streamText = (fullText: string) => {
    if (typewriterRef.current) window.clearInterval(typewriterRef.current);
    const clean = fullText.toLowerCase();
    let idx = 0;
    setInterimText('');
    setReviewText('');
    typewriterRef.current = window.setInterval(() => {
      idx += 2;
      setReviewText(clean.slice(0, idx));
      if (idx >= clean.length && typewriterRef.current) {
        window.clearInterval(typewriterRef.current);
        typewriterRef.current = null;
      }
    }, 12);
  };

  const callHybridReview = async (
    action: 'generate' | 'improve',
    overrideCategory?: ReviewCategory
  ) => {
    const activeCat = overrideCategory ?? category;
    const detailLevel = DETAIL_CYCLE[detailStepRef.current % DETAIL_CYCLE.length];
    detailStepRef.current += 1;

    setIsLoading(true);
    setVoiceError('');
    try {
      const recent = getRecentReviews();
      const res = await fetch('/api/feedback/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          lang,
          category: activeCat,
          detailLevel,
          text: reviewText,
          avoid: recent.slice(0, 12),
          nonce: Math.random(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.text && !data.fallback && !isTooSimilar(data.text, recent)) {
          rememberReview(data.text);
          streamText(data.text);
          return;
        }
      }
    } catch {
      // Fall back to offline procedural generator
    } finally {
      setIsLoading(false);
    }
    const offline =
      action === 'improve' && reviewText.trim()
        ? reviewText.trim().toLowerCase()
        : generateRandomHumanReview(lang, activeCat, detailLevel);
    rememberReview(offline);
    streamText(offline);
  };

  const toggleVoice = () => {
    setVoiceError('');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimText('');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Voice typing is supported in Chrome, Edge, or Safari.');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += ' ' + transcript;
          } else {
            interimChunk += ' ' + transcript;
          }
        }

        if (finalChunk.trim()) {
          const latinFinal = devanagariToLatin(finalChunk).toLowerCase();
          const merged = mergeSpeechChunks(committedRef.current, latinFinal).toLowerCase();
          committedRef.current = merged;
          setReviewText(merged);
          setInterimText('');
        } else if (interimChunk.trim()) {
          setInterimText(devanagariToLatin(interimChunk).toLowerCase());
        }
      };

      rec.onerror = (e) => {
        setIsListening(false);
        setInterimText('');
        if (e?.error === 'not-allowed') {
          setVoiceError('Microphone permission blocked. Please allow mic access.');
        } else if (e?.error !== 'aborted') {
          setVoiceError('Could not hear clearly. Please try again.');
        }
      };

      rec.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceError('Unable to start microphone on this device.');
    }
  };

  const handlePostToGoogle = () => {
    let finalCopy = reviewText.trim().toLowerCase();
    if (!finalCopy) {
      finalCopy = generateRandomHumanReview(lang, category, 'medium');
      setReviewText(finalCopy);
    }
    copyToClipboardRobust(finalCopy);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 3500);
  };

  const displayValue = interimText
    ? `${reviewText}${reviewText ? ' ' : ''}${interimText}`
    : reviewText;
  const hasText = reviewText.trim().length > 0;

  return (
    <section id="review-us" className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <BlurReveal className="text-center max-w-2xl mx-auto mb-8">
        <p className="font-script text-3xl sm:text-4xl text-[#6061B6] mb-1">
          Your words help us grow
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#00105B] tracking-tight">
          Share Your Real Looks Visit
          <span className="sr-only"> — Best Salon in Aurangabad, Bihar</span>
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#00105B]/70">
          Speak, write, or generate a quick note in your own words—one tap copies it and opens Google Maps.
        </p>
      </BlurReveal>

      <div className="glass-cream rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-white/75 p-1 border border-[#00105B]/10">
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                lang === 'hi' ? 'bg-[#00105B] text-[#FCF9EC]' : 'text-[#00105B]/75'
              }`}
            >
              Hinglish
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-[#00105B] text-[#FCF9EC]' : 'text-[#00105B]/75'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowStandee((s) => !s)}
            className="btn btn-xs bg-white/80 hover:bg-[#C9B5E0]/50 text-[#00105B] border border-[#D4AF37]/60 rounded-lg font-bold"
          >
            <Printer className="w-3.5 h-3.5 text-[#6061B6]" />
            <span>{showStandee ? 'Hide QR Standee' : 'Reception QR Standee'}</span>
          </button>
        </div>

        {/* Quick Categories for Targeted Reviews */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#00105B]/60 block">
            Quick Categories
          </span>
          <div className="flex flex-wrap gap-1.5">
            {REVIEW_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setCategory(cat.id);
                    callHybridReview('generate', cat.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00105B] text-[#FCF9EC] gold-border-btn'
                      : 'bg-white/80 hover:bg-[#C9B5E0]/45 text-[#00105B]/80 border border-[#00105B]/12'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          rows={4}
          value={displayValue}
          onChange={(e) => {
            setInterimText('');
            setReviewText(e.target.value.toLowerCase());
          }}
          placeholder={
            lang === 'hi'
              ? 'yaha type karein ya mic dabakar bolein (e.g. haircut aur staaf bohot badiya tha)..'
              : 'write a quick line or tap voice type..'
          }
          className="textarea w-full bg-white/90 border border-[#00105B]/15 rounded-2xl text-sm text-[#00105B] p-4 leading-relaxed focus:outline-none focus:border-[#6061B6]"
        />

        {voiceError && (
          <p className="text-xs font-semibold text-red-600">{voiceError}</p>
        )}

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleVoice}
              className={`btn h-10 min-h-10 px-4 rounded-xl font-bold text-xs flex-1 sm:flex-initial justify-center ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white border-0 animate-pulse'
                  : 'bg-white/90 hover:bg-[#C9B5E0]/50 text-[#00105B] border border-[#00105B]/15'
              }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#6061B6]" />}
              <span>{isListening ? 'Listening... Tap to Stop' : 'Voice Type'}</span>
            </button>

            {!hasText ? (
              <button
                type="button"
                onClick={() => callHybridReview('generate')}
                disabled={isLoading}
                className="btn h-10 min-h-10 px-5 bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl glass-btn gold-border-btn flex-1 sm:flex-initial justify-center"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{isLoading ? 'Writing...' : 'Generate Review'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => callHybridReview('improve')}
                  disabled={isLoading}
                  className="btn h-10 min-h-10 px-4 bg-[#C9B5E0]/75 hover:bg-[#C9B5E0] text-[#00105B] border-0 font-bold text-xs rounded-xl flex-1 sm:flex-initial justify-center"
                >
                  <Wand2 className="w-3.5 h-3.5 text-[#6061B6]" />
                  <span>{isLoading ? 'Polishing...' : 'AI Polish'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => callHybridReview('generate')}
                  disabled={isLoading}
                  className="btn h-10 min-h-10 px-4 bg-white/85 hover:bg-white text-[#00105B] border border-[#00105B]/15 font-bold text-xs rounded-xl flex-1 sm:flex-initial justify-center"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>New Random</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInterimText('');
                    setReviewText('');
                  }}
                  aria-label="Clear text"
                  className="btn h-10 min-h-10 w-10 p-0 bg-white/85 hover:bg-red-50 text-[#00105B]/70 hover:text-red-600 border border-[#00105B]/15 rounded-xl shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>

          {hasText && (
            <a
              href={SALON_INFO.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handlePostToGoogle}
              className="btn h-11 min-h-11 sm:h-10 sm:min-h-10 w-full sm:w-auto sm:ml-auto bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl glass-btn gold-border-btn px-5 justify-center"
            >
              {copiedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Copied! Opening Google...</span>
                </>
              ) : (
                <>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Copy & Post on Google</span>
                </>
              )}
            </a>
          )}
        </div>
      </div>

      {/* Printable Reception Desk QR Standee (Centered in A4 Page on Print) */}
      {showStandee && (
        <div className="mt-8 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-sm bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl gold-border-btn px-5"
            >
              <Printer className="w-4 h-4 text-[#D4AF37]" />
              <span>Print A4 Reception Standee</span>
            </button>
          </div>

          <div id="printable-standee" className="flex items-center justify-center">
            <div className="w-full max-w-sm rounded-3xl bg-[#FCF9EC] border-2 border-[#D4AF37] p-8 text-center shadow-2xl space-y-5">
              <img
                src="/images/logo.webp"
                alt="Real Looks Unisex Salon"
                className="h-20 w-auto mx-auto object-contain"
              />
              <div>
                <p className="font-script text-3xl text-[#6061B6]">Look good • Feel good • Be you</p>
                <h2 className="font-luxury text-2xl font-bold text-[#00105B] mt-1">
                  Loved Your Look Today?
                </h2>
                <p className="text-xs text-[#00105B]/75 mt-1">
                  Scan with your phone camera to share a quick review
                </p>
              </div>

              <div className="w-52 h-52 mx-auto rounded-2xl bg-white p-3 border-2 border-[#D4AF37]/80 shadow-sm">
                <img
                  src="/images/review-page-qr.webp"
                  alt="Scan to open Real Looks Review page"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="pt-2 border-t border-[#00105B]/10 text-[11px] font-bold text-[#00105B]/70">
                <p>Real Looks Unisex Salon</p>
                <p className="font-medium text-[#6061B6] mt-0.5">
                  Dani Bigha, near Vayuputra Fitness Club, Aurangabad
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
