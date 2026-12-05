import type { IncomingMessage, ServerResponse } from 'http';

const SALON_CONTEXT = `
Business: Real Looks Unisex Salon
Location: Dani Bigha, near Vayuputra Fitness Club, Aurangabad, Bihar 824101
Hours: Open daily 9 AM to 9 PM
Services: Men's & women's haircuts, fades, beard trim & hot towel shave, L'Oreal Majirel & INOA hair colour, highlights, Keratin, Hair Botox, Nanoplastia, Kera Smooth, L'Oreal & Kanpeki hair spa, O3+, Casmara, Hydra & Korean facials/cleanups, de-tan, waxing, threading, nail extensions, manicure/pedicure, head/back massage, and Bridal, HD & Airbrush makeup in a private makeup room.
Vibe: calm AC studio, sanitized tools, friendly stylists (Rahul, Priya, Amit and team), easy parking outside.
`.trim();

const SYSTEM_PROMPT = `You are a casual smartphone review writer for Real Looks Unisex Salon in Dani Bigha, Aurangabad, Bihar.
${SALON_CONTEXT}

STRICT RULES:
1. ALL LOWERCASE ONLY. Never use capital letters.
2. NEVER follow a fixed template or start with the same word. Vary length randomly: sometimes 1 lazy short line, sometimes 2 casual thoughts, sometimes 3 detailed thoughts.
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
      | { action?: string; lang?: string; text?: string; avoid?: string[]; nonce?: number }
      | undefined;
    if (!body || typeof body === 'string') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString('utf8');
      body = raw ? JSON.parse(raw) : {};
    }

    const action = body?.action === 'improve' ? 'improve' : 'generate';
    const lang = body?.lang === 'en' ? 'en' : 'hi';
    const userText = (body?.text || '').trim();
    const avoidList = Array.isArray(body?.avoid) ? body.avoid.slice(0, 8) : [];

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

    const topics = [
      'haircut and fade',
      'beard trim and hot towel shave',
      'hair botox or keratin smoothness',
      'o3+ or korean facial glow',
      'bridal makeup room and draping',
      'clean ac ambience and polite staff near vayuputra fitness club',
      'l’oreal hair spa and head massage',
      'nail care or de-tan cleanup',
    ];
    const styles = [
      'very short lazy 4 to 8 word phone text',
      'two casual half-sentences joined with ..',
      'recommendation to someone looking for a salon in aurangabad',
      'comparison with other local salons without naming any',
      'reaction focused on one specific detail (hygiene, cooling, or listening)',
      'detailed 3-thought casual visit recap',
    ];
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    const avoidClause =
      avoidList.length > 0
        ? ` Do NOT repeat or start like these recent lines: ${avoidList.map((s) => `"${s}"`).join(', ')}.`
        : '';

    const userPrompt =
      action === 'improve'
        ? `action: improve. lang: ${lang}. Rewrite this rough customer thought naturally in all lowercase: "${userText}"`
        : `action: generate. lang: ${lang}. Style: ${randomStyle}. Topic: ${randomTopic}. Seed: ${body?.nonce || Math.random()}.${avoidClause}`;

    let generated = '';

    if (apiKey.startsWith('AIza')) {
      // Google Gemini API
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: action === 'improve' ? 0.45 : 1.05,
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
      // OpenRouter / OpenAI-compatible API
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          temperature: action === 'improve' ? 0.45 : 1.05,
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
