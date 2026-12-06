import type { IncomingMessage, ServerResponse } from 'http';

const SALON_CONTEXT = `
Business: Real Looks Unisex Salon
Location: Dani Bigha, near Vayuputra Fitness Club, Aurangabad, Bihar 824101
Hours: Open daily 9 AM to 9 PM
Services by category:
- haircut: Men's & women's haircuts, skin fades, taper fades, layered cuts, bangs, blow-dry & hair styling.
- beard: Beard trim, sharp beard lineup, beard sculpting, hot towel shave, relaxing face/beard grooming.
- treatment: Keratin, Hair Botox, Nanoplastia, Kera Smooth, L'Oreal Majirel & INOA hair colour, highlights, balayage.
- facial: O3+ facial, Casmara peel-off mask, Hydra facial, Korean glass-skin facial, de-tan & cleanups.
- bridal: Bridal HD & Airbrush makeup, party/engagement makeup, saree draping, hairdos in a private bridal makeup room.
- spa: L'Oreal & Kanpeki hair spa, scalp care, head/back massage, manicure, pedicure, nail extensions.
- ambience: Calm AC studio, UV-sanitized tools, fresh blades & towels, polite stylists who listen first, easy parking outside.
`.trim();

const CATEGORY_TOPICS: Record<string, string> = {
  all: 'any salon service at Real Looks (haircut, beard, keratin/botox, facial, hair spa, bridal makeup, or ambience)',
  haircut: 'men’s or women’s haircut, fade, layer cut, or styling',
  beard: 'beard trim, sharp lineup, beard shaping, or hot towel shave',
  treatment: 'keratin, hair botox, nanoplastia, hair smoothening, or L’Oreal hair colour/highlights',
  facial: 'O3+ facial, Korean glass-skin facial, Hydra facial, Casmara, or de-tan cleanup',
  bridal: 'HD or airbrush bridal makeup, party makeup, hairdo, or the private bridal makeup room',
  spa: 'L’Oreal or Kanpeki hair spa, relaxing head massage, manicure, pedicure, or nail extensions',
  ambience: 'calm AC studio atmosphere, UV-sanitized tools, hygiene, parking, or polite staff who listen',
};

const DETAIL_INSTRUCTIONS: Record<string, string> = {
  lazy: 'LENGTH = LAZY SHORT: Write ONLY 4 to 10 words total, like a quick lazy one-line smartphone text.',
  medium: 'LENGTH = MEDIUM: Write 12 to 22 words (1 to 2 casual thoughts) mentioning what was done and how it felt.',
  detailed: 'LENGTH = DETAILED: Write 25 to 42 words (2 to 3 natural casual thoughts) covering the service, a specific detail (like hygiene, listening, AC, or finish), and overall vibe.',
};

const SYSTEM_PROMPT = `You are a casual smartphone review writer for Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.
${SALON_CONTEXT}

STRICT RULES:
1. ALL LOWERCASE ONLY. Never use capital letters.
2. NO FIXED TEMPLATE OR REPEATED STARTER: Never start reviews with the same word or follow a predictable structure. Randomly start with a feeling, the service, a friend's tip, the area (dani bigha / near vayuputra), a specific detail, or a casual reaction.
3. Include natural human texting quirks, minor spelling/grammar slips, and mobile shorthand (e.g. 'v good', 'definetly', 'to good', 'alot', 'bcz', 'staaf', 'bohot', 'badiya', 'mast', 'ni', 'kafi', '5star', '..').
4. LANGUAGE:
   - If lang is 'hi': write in natural conversational HINGLISH using ONLY English/Latin letters (never Devanagari). Example: 'dani bigha me best salon h.. hair cut bohot mast hua aur staaf bhi polite h'
   - If lang is 'en': write in casual Indian mobile English.
5. If action is 'improve', preserve the user's meaning and casual imperfections without turning it into formal corporate English.
6. Return ONLY strict JSON: {"text": "..."}`;

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    let body = req.body as
      | {
          action?: string;
          lang?: string;
          category?: string;
          detailLevel?: string;
          text?: string;
          avoid?: string[];
          nonce?: number;
        }
      | undefined;
    if (!body || typeof body === 'string') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString('utf8');
      body = raw ? JSON.parse(raw) : {};
    }

    const action = body?.action === 'improve' ? 'improve' : 'generate';
    const lang = body?.lang === 'en' ? 'en' : 'hi';
    const category =
      body?.category && CATEGORY_TOPICS[body.category] ? body.category : 'all';
    const detailLevel =
      body?.detailLevel && DETAIL_INSTRUCTIONS[body.detailLevel]
        ? body.detailLevel
        : (['lazy', 'medium', 'detailed'][Math.floor(Math.random() * 3)] as string);
    const userText = (body?.text || '').trim();
    const avoidList = Array.isArray(body?.avoid) ? body.avoid.slice(0, 12) : [];

    const apiKey =
      process.env.ReviewBotRealLooks ||
      process.env.OPENROUTER_API_KEY ||
      process.env.GEMINI_API_KEY ||
      '';

    if (!apiKey) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ fallback: true }));
      return;
    }

    const angles = [
      'start with the result or feeling directly',
      'start with coming from nearby dani bigha or vayuputra gym',
      'start with a friend recommendation or first-time visit',
      'start with one small detail like clean tools, ac, or no rush',
      'start with a casual recommendation for aurangabad locals',
      'phrase it like a spontaneous phone note',
    ];
    const randomAngle = angles[Math.floor(Math.random() * angles.length)];
    const topicText = CATEGORY_TOPICS[category];
    const detailRule = DETAIL_INSTRUCTIONS[detailLevel];
    const avoidClause =
      avoidList.length > 0
        ? ` Do NOT repeat, paraphrase, or start with the first 2 words of these recent reviews: ${avoidList.map((s) => `"${s}"`).join(', ')}.`
        : '';

    const userPrompt =
      action === 'improve'
        ? `action: improve. lang: ${lang}. Category focus: ${topicText}. Rewrite this rough customer thought naturally in all lowercase: "${userText}"`
        : `action: generate. lang: ${lang}. ${detailRule} Category focus: ${topicText}. Angle: ${randomAngle}. Seed: ${body?.nonce || Math.random()}.${avoidClause}`;

    let generated = '';

    if (apiKey.startsWith('AIza')) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: action === 'improve' ? 0.5 : 1.1,
              responseMimeType: 'application/json',
            },
          }),
        }
      );
      if (r.ok) {
        const data = await r.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(rawText);
        generated = (parsed?.text || parsed?.improved || '').toLowerCase().trim();
      }
    } else {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          temperature: action === 'improve' ? 0.5 : 1.1,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (r.ok) {
        const data = await r.json();
        const rawText = data?.choices?.[0]?.message?.content || '';
        const parsed = JSON.parse(rawText);
        generated = (parsed?.text || parsed?.improved || '').toLowerCase().trim();
      }
    }

    if (!generated) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ fallback: true }));
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ text: generated.toLowerCase(), source: 'ai' }));
  } catch {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ fallback: true }));
  }
}
