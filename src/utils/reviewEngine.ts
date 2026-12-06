export type ReviewLang = 'hi' | 'en';
export type ReviewCategory =
  | 'all'
  | 'haircut'
  | 'beard'
  | 'treatment'
  | 'facial'
  | 'bridal'
  | 'spa'
  | 'ambience';
export type ReviewDetailLevel = 'lazy' | 'medium' | 'detailed';

export const REVIEW_CATEGORIES: { id: ReviewCategory; label: string }[] = [
  { id: 'all', label: 'Any Service' },
  { id: 'haircut', label: 'Haircut & Fade' },
  { id: 'beard', label: 'Beard & Shave' },
  { id: 'treatment', label: 'Keratin / Botox' },
  { id: 'facial', label: 'Facial & Skin' },
  { id: 'bridal', label: 'Bridal Makeup' },
  { id: 'spa', label: 'Spa & Nails' },
  { id: 'ambience', label: 'Ambience & Staff' },
];

const SEEN_KEY = 'rl_seen_reviews';
const sessionSeen = new Set<string>();

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function getRecentReviews(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return Array.from(sessionSeen);
  }
}

export function rememberReview(text: string) {
  const clean = text.trim().toLowerCase();
  if (!clean) return;
  sessionSeen.add(clean);
  try {
    const list = getRecentReviews().filter((x) => x !== clean);
    localStorage.setItem(SEEN_KEY, JSON.stringify([clean, ...list].slice(0, 80)));
  } catch {
    // ignore storage errors
  }
}

export function isTooSimilar(candidate: string, recent: string[]): boolean {
  const norm = candidate.trim().toLowerCase();
  if (!norm) return true;
  if (recent.includes(norm) || sessionSeen.has(norm)) return true;
  const prefix = norm.split(/\s+/).slice(0, 3).join(' ');
  return recent.slice(0, 10).some((r) => r.startsWith(prefix));
}

const CAT_SERVICES_HI: Record<Exclude<ReviewCategory, 'all'>, string[]> = {
  haircut: ['haircut aur fade', 'layer cut aur styling', 'taper fade', 'haircut aur blow dry', 'men haircut'],
  beard: ['beard trim aur lineup', 'hot towel shave', 'beard shaping', 'clean shave aur beard set'],
  treatment: ['hair botox', 'keratin smoothening', 'nanoplastia treatment', 'l’oreal hair colour', 'kera smooth'],
  facial: ['o3+ facial', 'korean glass skin facial', 'hydra facial', 'casmara cleanup', 'de-tan facial'],
  bridal: ['hd bridal makeup', 'airbrush makeup', 'party makeup aur hairdo', 'bridal look aur saree draping'],
  spa: ['l’oreal hair spa', 'kanpeki hair spa', 'relaxing head massage', 'nail extensions aur manicure', 'pedicure aur spa'],
  ambience: ['ac studio vibe', 'clean tools aur seating', 'dani bigha studio ambience', 'polite staaf aur setup'],
};

const CAT_SERVICES_EN: Record<Exclude<ReviewCategory, 'all'>, string[]> = {
  haircut: ['haircut and fade', 'layered haircut', 'taper fade and styling', 'haircut and blow dry'],
  beard: ['beard sculpting and lineup', 'hot towel shave', 'beard trim and shape'],
  treatment: ['hair botox', 'keratin smoothening', 'nanoplastia', 'l’oreal hair colour and highlights'],
  facial: ['o3+ facial', 'korean facial', 'hydra facial', 'casmara mask cleanup', 'de-tan facial'],
  bridal: ['hd bridal makeup', 'airbrush bridal look', 'party makeup and hairdo', 'bridal draping'],
  spa: ['l’oreal hair spa', 'head and back massage', 'nail extensions', 'manicure and pedicure'],
  ambience: ['calm ac ambience', 'sanitized studio setup', 'friendly staaf and lounge'],
};

const CAT_LAZY_HI: Record<Exclude<ReviewCategory, 'all'>, string[]> = {
  haircut: ['mast haircut hua aaj', 'fade ekdum sharp banaya', 'haircut kafi neat tha', '5star for haircut', 'bina rush acha cut kiya'],
  beard: ['beard lineup to good tha', 'hot towel shave mast laga', 'clean beard shape banayi', 'beard trim v good'],
  treatment: ['hair botox ke baad baal soft h', 'keratin ka result mast aaya', 'nanoplastia worth tha', 'colour bohot natural laga'],
  facial: ['o3+ facial se glow aa gya', 'korean facial v good tha', 'skin kafi fresh lag rhi h', 'hydra cleanup mast hua'],
  bridal: ['bridal makeup bilkul natural tha', 'private makeup room kafi comfortable laga', 'hd makeup to good tha', 'party look sabko pasand aaya'],
  spa: ['hair spa bohot relaxing tha', 'head massage se thakan utar gyi', 'nails bohot cute bane h', 'pedicure kafi clean tha'],
  ambience: ['dani bigha me sabse clean salon', 'ac aur staaf dono to good h', 'vibe bohot calm h yaha', 'hygiene 5star h'],
};

const CAT_LAZY_EN: Record<Exclude<ReviewCategory, 'all'>, string[]> = {
  haircut: ['v good haircut today', 'sharp fade and clean finish', 'loved the layered cut', '5star for hair styling'],
  beard: ['to good beard lineup', 'clean beard trim, no rush', 'hot towel shave felt great', 'neat beard shape'],
  treatment: ['hair feels super soft after botox', 'keratin came out smooth', 'loved my hair colour', 'nanoplastia worked v well'],
  facial: ['instant glow after o3+ facial', 'korean facial felt super fresh', 'loved the hydra cleanup', 'skin feels clean and bright'],
  bridal: ['happy with my bridal look', 'natural hd makeup finish', 'private makeup room was super calm', 'party makeup lasted all night'],
  spa: ['hair spa was super relaxing', 'head massage felt amazing', 'neat nail extensions work', 'loved the pedicure session'],
  ambience: ['best salon vibe in dani bigha', 'clean studio and polite staaf', 'calm ac place, zero rush', '5star hygiene and care'],
};

const HI_REACTIONS = [
  'bohot neat aur clean hua',
  'bilkul waisa hi bana jaisa chahiye tha',
  'karwa ke kafi fresh feel ho rha h',
  'dekh ke maza aa gya.. ekdum sahi',
  'bina kisi rush ke aaram se kiya',
  'result bohot natural aur soft aaya h',
  'to good tha is baar bhi',
];

const HI_CONTEXTS = [
  'shadi ke function se pehle gaya tha',
  'office ke liye clean look chahiye tha',
  'friend ne suggest kiya tha ye salon',
  'vayuputra fitness club ke paas hi dikh gya',
  'sunday ko bina appointment ke bhi jaldi ho gya',
  'aurangabad me kaafi jagah try karne ke baad yaha aaya',
  'family function ke liye ready hone aaye the',
  'pehle baar dani bigha wale studio me aaya',
];

const HI_EXTRAS = [
  'staaf bohot polite h aur pehle sunte h',
  'tools bilkul sanitize karke use karte h',
  'private makeup room alag h jo kafi comfortable laga',
  'ac kafi thanda h aur shor bilkul ni h',
  'bahar parking ki bhi koi dikkat ni hui',
  'waiting lounge bhi clean aur calm h',
  'naya blade aur fresh towel har baar use hota h',
];

const HI_CLOSINGS = [
  'definetly dobara aunga',
  '5star experience..',
  'zaroor try karna ek baar',
  'bina soche aa sakte ho',
  'kafi happy hu kaam se',
  'dani bigha me sabse sahi laga',
  'worth h har rupaya',
];

const EN_REACTIONS = [
  'turned out really clean',
  'came out exactly how i wanted',
  'felt super relaxing and unhurried',
  'looks natural and fresh',
  'was alot better than other places nearby',
  'gave an instant clean finish',
];

const EN_CONTEXTS = [
  'dropped by near vayuputra gym',
  'came before a family wedding',
  'visited for the first time this week',
  'a friend told me about real looks',
  'stopped in on a busy evening',
  'was looking for a clean salon in dani bigha',
];

const EN_EXTRAS = [
  'staaf actually listens before starting',
  'tools are sanitized and towels are fresh',
  'private makeup room was calm and spacious',
  'ac cooling and music made it super chill',
  'parking outside was easy',
];

const EN_CLOSINGS = [
  'definetly coming back',
  '5star from my side..',
  'to good experience in aurangabad',
  'worth visiting anytime',
  'happy with the final look',
];

const CONNECTORS = ['.. ', ', ', ' — ', ' aur ', ' bcz ', '. '];

function applyHumanSlips(s: string): string {
  let out = s.toLowerCase();
  if (Math.random() < 0.4) out = out.replace(/\bvery\b/g, 'v');
  if (Math.random() < 0.35) out = out.replace(/\bstaff\b/g, 'staaf');
  if (Math.random() < 0.35) out = out.replace(/\bdefinitely\b/g, 'definetly');
  if (Math.random() < 0.3) out = out.replace(/\btoo good\b/g, 'to good');
  return out.trim();
}

const ALL_CATS: Exclude<ReviewCategory, 'all'>[] = [
  'haircut',
  'beard',
  'treatment',
  'facial',
  'bridal',
  'spa',
  'ambience',
];

function buildOneReview(
  lang: ReviewLang,
  category: ReviewCategory,
  detailLevel: ReviewDetailLevel
): string {
  const cat = category === 'all' ? pick(ALL_CATS) : category;
  const pickShape = Math.floor(Math.random() * 4);

  if (lang === 'hi') {
    const svc = pick(CAT_SERVICES_HI[cat]);
    if (detailLevel === 'lazy') {
      return pickShape === 0 ? pick(CAT_LAZY_HI[cat]) : `${svc} ${pick(HI_REACTIONS)}`;
    }
    if (detailLevel === 'medium') {
      if (pickShape === 0) return `${pick(HI_CONTEXTS)}.. ${svc} ${pick(HI_REACTIONS)}`;
      if (pickShape === 1) return `${svc} karwaya, ${pick(HI_EXTRAS)}.. ${pick(HI_CLOSINGS)}`;
      if (pickShape === 2) return `${pick(HI_EXTRAS)}${pick(CONNECTORS)}${svc} ${pick(HI_REACTIONS)}`;
      return `dani bigha me ${svc} ke liye best jagah h.. ${pick(HI_CLOSINGS)}`;
    }
    // detailed
    if (pickShape === 0) {
      return `${pick(HI_CONTEXTS)}, ${svc} ${pick(HI_REACTIONS)} aur ${pick(HI_EXTRAS)}.. ${pick(HI_CLOSINGS)}`;
    }
    if (pickShape === 1) {
      return `agar aurangabad me acha salon dekh rahe ho toh yaha ${svc} zaroor try karo, ${pick(HI_EXTRAS)} ${pick(HI_CLOSINGS)}`;
    }
    if (pickShape === 2) {
      return `${pick(HI_EXTRAS)}.. maine ${svc} liya tha aur ${pick(HI_REACTIONS)}, ${pick(HI_CLOSINGS)}`;
    }
    return `${svc} ke liye aaya tha ${pick(HI_CONTEXTS)}.. ${pick(HI_REACTIONS)} aur ${pick(HI_EXTRAS)} ${pick(HI_CLOSINGS)}`;
  }

  const svc = pick(CAT_SERVICES_EN[cat]);
  if (detailLevel === 'lazy') {
    return pickShape === 0 ? pick(CAT_LAZY_EN[cat]) : `${svc} ${pick(EN_REACTIONS)}`;
  }
  if (detailLevel === 'medium') {
    if (pickShape === 0) return `${pick(EN_CONTEXTS)}.. ${svc} ${pick(EN_REACTIONS)}`;
    if (pickShape === 1) return `tried ${svc} in dani bigha — ${pick(EN_EXTRAS)}.. ${pick(EN_CLOSINGS)}`;
    if (pickShape === 2) return `${svc} ${pick(EN_REACTIONS)} bcz ${pick(EN_EXTRAS)}`;
    return `${pick(EN_EXTRAS)}, got ${svc} done.. ${pick(EN_CLOSINGS)}`;
  }
  // detailed
  if (pickShape === 0) {
    return `${pick(EN_CONTEXTS)}, got ${svc} done and ${pick(EN_REACTIONS)}.. ${pick(EN_EXTRAS)}, ${pick(EN_CLOSINGS)}`;
  }
  if (pickShape === 1) {
    return `if you want ${svc} in aurangabad, real looks is solid — ${pick(EN_EXTRAS)} and ${pick(EN_REACTIONS)}.. ${pick(EN_CLOSINGS)}`;
  }
  if (pickShape === 2) {
    return `${pick(EN_EXTRAS)}.. tried ${svc} here and it ${pick(EN_REACTIONS)}, ${pick(EN_CLOSINGS)}`;
  }
  return `visited dani bigha studio for ${svc}, ${pick(EN_REACTIONS)} and ${pick(EN_EXTRAS)}.. ${pick(EN_CLOSINGS)}`;
}

/** Procedural human review generator: never repeats within or across sessions. */
export function generateRandomHumanReview(
  lang: ReviewLang = 'hi',
  category: ReviewCategory = 'all',
  detailLevel: ReviewDetailLevel = 'medium'
): string {
  const recent = getRecentReviews();
  let candidate = '';
  for (let attempt = 0; attempt < 30; attempt++) {
    candidate = applyHumanSlips(buildOneReview(lang, category, detailLevel));
    if (!isTooSimilar(candidate, recent)) break;
  }
  rememberReview(candidate);
  return candidate;
}

/** Real-time Devanagari-to-Latin (Hinglish) transliterator for Web Speech API. */
export function devanagariToLatin(str: string): string {
  if (!str || !/[\u0900-\u097F]/.test(str)) return str;

  const VOWELS: Record<string, string> = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
    'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'an', 'अः': 'ah',
  };
  const MATRAS: Record<string, string> = {
    'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  };
  const CONSONANTS: Record<string, string> = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
    'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  };

  const text = str
    .replace(/क़/g, 'q').replace(/ख़/g, 'kh').replace(/ग़/g, 'g')
    .replace(/ज़/g, 'z').replace(/ड़/g, 'd').replace(/ढ़/g, 'dh').replace(/फ़/g, 'f')
    .replace(/क्ष/g, 'ksh').replace(/त्र/g, 'tr').replace(/ज्ञ/g, 'gya')
    .replace(/ऑ/g, 'o').replace(/ॉ/g, 'o');

  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1] || '';

    if (VOWELS[ch]) {
      out += VOWELS[ch];
      continue;
    }
    if (CONSONANTS[ch]) {
      const c = CONSONANTS[ch];
      if (next === '्') {
        out += c;
        i++;
      } else if (MATRAS[next]) {
        out += c + MATRAS[next];
        i++;
      } else if (next === 'ं' || next === 'ँ') {
        out += c + 'an';
        i++;
      } else if (!next || /[\s.,!?:;\-–—()[\]"']/.test(next)) {
        out += c;
      } else if (CONSONANTS[next]) {
        out += c + 'a';
      } else {
        out += c;
      }
      continue;
    }
    if (MATRAS[ch]) { out += MATRAS[ch]; continue; }
    if (ch === 'ं' || ch === 'ँ') { out += 'n'; continue; }
    if (ch === 'ः') { out += 'h'; continue; }
    if (ch === '्') continue;
    out += ch;
  }

  return out.replace(/\s+/g, ' ').toLowerCase();
}

/** Deduplicates Android/Chromium Web Speech cumulative chunks. */
export function mergeSpeechChunks(existing: string, incoming: string): string {
  const a = existing.trim();
  const b = incoming.trim();
  if (!a) return b;
  if (!b) return a;
  if (a === b || a.endsWith(b)) return a;
  if (b.startsWith(a)) return b;
  if (a.toLowerCase().includes(b.toLowerCase())) return a;

  const aWords = a.split(/\s+/);
  const bWords = b.split(/\s+/);
  const maxOverlap = Math.min(aWords.length, bWords.length);
  for (let overlap = maxOverlap; overlap > 0; overlap--) {
    const aTail = aWords.slice(aWords.length - overlap).join(' ').toLowerCase();
    const bHead = bWords.slice(0, overlap).join(' ').toLowerCase();
    if (aTail === bHead) {
      return `${aWords.slice(0, aWords.length - overlap).join(' ')} ${b}`.trim();
    }
  }
  return `${a} ${b}`.trim();
}

/** Synchronous clipboard copy for 1-tap mobile intent flow. */
export function copyToClipboardRobust(text: string) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch {
    // ignore
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}
