export type ReviewLang = 'hi' | 'en';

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
    localStorage.setItem(SEEN_KEY, JSON.stringify([clean, ...list].slice(0, 40)));
  } catch {
    // ignore storage errors
  }
}

const HI_LAZY = [
  'mast haircut hua aaj',
  'v good service aur clean jagah h',
  'bohot badiya kaam karte h yaha',
  '5star for haircut and beard',
  'sahi jagah h dani bigha me',
  'facial ke baad face fresh lag rha h',
  'ac aur staaf dono to good h',
  'paisa vasool haircut.. maza aa gya',
  'hair spa bohot relaxing tha',
  'bridal makeup badiya tha bilkul natural',
];

const HI_SERVICES = [
  'haircut aur fade',
  'beard trim aur shave',
  'hair botox treatment',
  'keratin smoothening',
  'nanoplastia',
  'o3+ facial',
  'korean cleanup',
  'hydra facial',
  'l’oreal hair spa',
  'party makeup',
  'bridal makeup aur draping',
  'head massage aur hair wash',
  'hair colour aur highlights',
  'de-tan cleanup',
];

const HI_REACTIONS = [
  'bohot neat aur clean hua',
  'bilkul waisa hi bana jaisa chahiye tha',
  'karwa ke kafi fresh feel ho rha h',
  'dekh ke maza aa gya.. ekdum sharp',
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

const EN_LAZY = [
  'v good haircut today',
  'clean place and polite staaf',
  'loved the facial glow.. 5star',
  'best salon vibe in dani bigha',
  'hair feels super soft after botox',
  'to good beard lineup, no rush',
  'neat work and calm ac studio',
  'happy with my bridal look',
];

const EN_SERVICES = [
  'haircut and fade',
  'beard sculpting and hot towel shave',
  'keratin and hair spa',
  'hair botox',
  'o3+ facial',
  'korean facial cleanup',
  'hydra facial',
  'bridal hd makeup',
  'hair colour and blow dry',
  'de-tan and head massage',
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
];

const EN_EXTRAS = [
  'staaf actually listens before cutting',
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

function buildOneReview(lang: ReviewLang): string {
  const fmt = Math.floor(Math.random() * 7);
  if (lang === 'hi') {
    if (fmt === 0) return pick(HI_LAZY);
    if (fmt === 1) return `${pick(HI_SERVICES)} ${pick(HI_REACTIONS)}`;
    if (fmt === 2) return `${pick(HI_CONTEXTS)}.. ${pick(HI_SERVICES)} ${pick(HI_REACTIONS)}`;
    if (fmt === 3) return `${pick(HI_EXTRAS)}${pick(CONNECTORS)}${pick(HI_CLOSINGS)}`;
    if (fmt === 4) return `agar aurangabad me acha salon dekh rahe ho toh yaha ${pick(HI_SERVICES)} try karo, ${pick(HI_EXTRAS)}`;
    if (fmt === 5) return `${pick(HI_SERVICES)} karwaya, ${pick(HI_EXTRAS)}.. ${pick(HI_CLOSINGS)}`;
    return `${pick(HI_CONTEXTS)}, ${pick(HI_SERVICES)} ${pick(HI_REACTIONS)} aur ${pick(HI_EXTRAS)} ${pick(HI_CLOSINGS)}`;
  }

  if (fmt === 0) return pick(EN_LAZY);
  if (fmt === 1) return `${pick(EN_SERVICES)} ${pick(EN_REACTIONS)}`;
  if (fmt === 2) return `${pick(EN_CONTEXTS)}.. ${pick(EN_SERVICES)} ${pick(EN_REACTIONS)}`;
  if (fmt === 3) return `${pick(EN_EXTRAS)}, ${pick(EN_CLOSINGS)}`;
  if (fmt === 4) return `tried ${pick(EN_SERVICES)} in dani bigha — ${pick(EN_EXTRAS)}.. ${pick(EN_CLOSINGS)}`;
  if (fmt === 5) return `${pick(EN_SERVICES)} ${pick(EN_REACTIONS)} bcz ${pick(EN_EXTRAS)}`;
  return `${pick(EN_CONTEXTS)}, got ${pick(EN_SERVICES)} done and ${pick(EN_EXTRAS)}.. ${pick(EN_CLOSINGS)}`;
}

/** Procedural human review generator: never repeats within or across sessions. */
export function generateRandomHumanReview(lang: ReviewLang = 'hi'): string {
  const seen = new Set([...getRecentReviews(), ...sessionSeen]);
  let candidate = '';
  for (let attempt = 0; attempt < 25; attempt++) {
    candidate = applyHumanSlips(buildOneReview(lang));
    if (!seen.has(candidate)) break;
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
