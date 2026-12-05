import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie } from 'lucide-react';

interface CookieBannerProps {
  onOpenCookiesPolicy: () => void;
}

const STORAGE_KEY = 'rl_cookie_consent';

export const CookieBanner: React.FC<CookieBannerProps> = ({ onOpenCookiesPolicy }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 2200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const choose = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, updatedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-16 lg:bottom-6 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-md z-40 glass-surface rounded-2xl p-4 border border-[#D4AF37]/60 shadow-xl"
          role="region"
          aria-label="Cookie Consent"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00105B] flex items-center justify-center flex-shrink-0">
              <Cookie className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="space-y-2.5 flex-1">
              <p className="text-xs text-[#00105B]/85 leading-relaxed">
                We use essential browser storage to remember your preferences and keep the site fast. Read our{' '}
                <button
                  type="button"
                  onClick={onOpenCookiesPolicy}
                  className="font-bold text-[#6061B6] underline cursor-pointer"
                >
                  Cookies Policy
                </button>
                .
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => choose('accepted')}
                  className="btn btn-xs bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold rounded-lg gold-border-btn px-3.5"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => choose('essential')}
                  className="btn btn-xs bg-white/80 hover:bg-[#C9B5E0]/50 text-[#00105B] border border-[#00105B]/15 font-semibold rounded-lg px-3"
                >
                  Essential Only
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
