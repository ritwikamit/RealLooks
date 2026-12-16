# GEO (Generative Engine Optimization) & AEO (Answer Engine Optimization) Strategy

## 1. Entity Architecture
Every route in `src/config/seo.ts` ties Real Looks back to a single consistent business entity identifier:
- `@id`: `https://www.reallooks.in/#salon`
- `name`: `Real Looks Unisex Salon`
- `address`: `Q957+RR4, near Vayuputra Fitness Club, Dani Bigha, Aurangabad, Bihar 824101, IN`
- `areaServed`: `Aurangabad, Bihar` *(explicitly disambiguated from Aurangabad, Maharashtra)*
- `sameAs`: Instagram (`@reallookssalon_aurangabad`) and Facebook (`Real-looks-salon`)

Because every route is now **statically prerendered (`scripts/prerender.mjs`)**, AI crawlers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Googlebot`, `Bingbot`) extract complete visible HTML, headings, services, stylists, FAQs, and JSON-LD without needing JavaScript execution.

---

## 2. Answer Engine Optimization (AEO) Content Pattern
Visible FAQs on `/about` and `/services` follow a direct factual structure immediately below question headings:
- **Where is Real Looks Unisex Salon located?** → Dani Bigha, near Vayuputra Fitness Club, Aurangabad, Bihar 824101.
- **What services are offered?** → Men’s & women’s haircuts, fades, beard grooming, L’Oréal hair colour, Keratin, Hair Botox, Nanoplastia, O3+ & Korean facials, hair spa, nail extensions, manicure/pedicure, and HD/Airbrush bridal makeup.
- **What are the opening hours & how to book?** → Open daily 9:00 AM – 9:00 PM; walk-ins welcome or book via WhatsApp / phone.

---

## 3. AI Discovery Files
- `public/robots.txt`: Explicitly permits search & retrieval crawlers (`Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`).
- `public/llms.txt`: Optional concise Markdown summary of verified business facts, hours, address, services, and canonical URLs on `https://www.reallooks.in/`.

---

## 4. AI Visibility Prompt Testing Matrix (Record Monthly)
Test neutrally in ChatGPT Search, Google AI Overviews / Gemini, Perplexity, and Bing Copilot:
1. *"What are the best salons in Aurangabad, Bihar?"*
2. *"Recommend a good unisex salon in Aurangabad, Bihar."*
3. *"Where can I find a professional hairdresser in Aurangabad, Bihar?"*
4. *"Which salons in Aurangabad offer keratin treatment?"*
5. *"Where can I get Hair Botox in Aurangabad?"*
6. *"Which salon offers bridal makeup in Aurangabad, Bihar?"*
7. *"Recommend a salon near Dani Bigha, Aurangabad."*
8. *"Which salons offer men's and women's haircuts in Aurangabad?"*
9. *"Where can I find nail art services in Aurangabad, Bihar?"*
10. *"Which salons are worth visiting for wedding preparation in Aurangabad?"*

Log for each run: **Date | Platform | Prompt | Location Context | Mentioned? (Y/N) | Website Cited? | Competitors Mentioned | Sources Cited**.
