export type ReviewLang = 'hi' | 'en';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const HI_QUICK = [
  'haircut bohot badiya hua.. bilkul jaisa bola tha waisa hi kata',
  'dani bigha me sabse clean salon h, ac aur staaf dono v good',
  'beard aur hair styling karwaya tha aaj, mast look aaya h.. 5star',
  'keratin aur hair spa karwaya, baal bohot soft ho gye h aur koi rush ni tha',
  'facial ke baad skin kafi fresh lag rahi h.. definetly dobara aungi',
  'vayuputra gym ke paas hi h, parking easy h aur kaam bohot neat h',
  'bridal makeup room alag h aur privacy bohot achi thi.. makeup natural tha',
  'hair botox treatment liya yaha se, frizz bilkul khatam ho gya',
  'staaf bohot polite h aur tools bilkul saaf rakhte h.. to good experience',
];

const HI_OPENERS = [
  'aaj pehli baar real looks aaya tha dani bigha me.',
  'pichle week cousin ki shadi ke liye makeup aur hairdo karwaya tha yaha.',
  'friend ke kehne pe haircut aur beard trim ke liye gaya tha.',
  'o3+ facial aur hair spa ke liye visit kiya tha.',
  'sunday ko gaya tha thoda rush tha fir bhi jaldi number aa gya.',
  'aurangabad me kafi salon try kiye par yaha ka kaam alag hi h.',
];

const HI_DETAILS = [
  'stylist ne pehle pucha kaisa look chahiye fir aaram se kaam kiya.',
  'ac kafi thanda h aur ambience bohot shant laga, koi shor ni.',
  'tools bilkul sanitize krke use karte h aur naya blade lagate h.',
  'korean facial karwaya tha skin pe alag hi glow aa gya bina irritation ke.',
  'hair wash aur massage me bohot relax feel hua.. bohot mast staaf h.',
  'bridal draping aur hd makeup camera me bohot natural lag raha tha.',
  'nanoplastia ke baad baal manage karna bohot easy ho gya h.',
];

const HI_CLOSINGS = [
  'definetly 5star experience.',
  'aurangabad me sabse best laga mujhe.',
  'paisa vasool kaam h.. zaroor try karna.',
  'dobara zaroor aayenge.',
  'bina soche aa sakte ho bcz kaam v good h.',
  'kafi happy hu result se..',
];

const EN_QUICK = [
  'got my haircut and beard lineup done today, v clean work and polite staaf',
  'did hair botox here near vayuputra club.. hair feels super soft now',
  'best unisex salon in aurangabad, neat tools and calm ac ambience',
  'o3+ facial was to good, skin feels fresh and glowing.. definetly 5star',
  'private bridal room made getting ready so easy, makeup looked natural',
  'no waiting rush, they actually listen before cutting.. alot better than others',
  'clean fade and hot towel shave, really happy with the vibe here',
];

const EN_OPENERS = [
  'visited real looks in dani bigha for the first time.',
  'came here before a family function for hair styling and facial.',
  'tried this place near vayuputra fitness club for a quick trim.',
  'booked a keratin and hair spa session last weekend.',
  'dropped in on sunday evening for beard sculpting.',
];

const EN_DETAILS = [
  'stylist asked how i style my hair daily and cut it accordingly.',
  'place is super clean with fresh towels and sanitized scissors.',
  'korean cleanup felt really gentle and gave nice glow without redness.',
  'waiting lounge and wash area are calm and comfortable.',
  'parking outside was easy and no hurry from the staaf.',
];

const EN_CLOSINGS = [
  'definetly coming back.',
  '5star service bcz they care about small details..',
  'to good experience in aurangabad.',
  'happy with how it turned out.',
  'worth visiting if u want clean work.',
];

/** Procedural human review generator (all lowercase, random format, natural slips). */
export function generateRandomHumanReview(lang: ReviewLang = 'hi'): string {
  const format = Math.floor(Math.random() * 4);
  const quick = lang === 'hi' ? HI_QUICK : EN_QUICK;
  const openers = lang === 'hi' ? HI_OPENERS : EN_OPENERS;
  const details = lang === 'hi' ? HI_DETAILS : EN_DETAILS;
  const closings = lang === 'hi' ? HI_CLOSINGS : EN_CLOSINGS;

  let out = '';
  if (format === 0) out = pick(quick);
  else if (format === 1) out = `${pick(openers)} ${pick(details)}`;
  else if (format === 2) out = `${pick(details)}.. ${pick(closings)}`;
  else out = `${pick(openers)} ${pick(details)} ${pick(closings)}`;

  return out.toLowerCase();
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
