# SEO Manual Actions Required by Owner

The following external account actions cannot be executed from the code repository and require your direct login:

---

## 1. Google Search Console (`https://www.reallooks.in/`)
1. Verify a **Domain property** (`reallooks.in`) or **URL-prefix property** for **`https://www.reallooks.in/`** (canonical www hostname).
2. Under **Sitemaps**, submit: `https://www.reallooks.in/sitemap.xml`.
3. Use **URL Inspection → Request Indexing** for:
   - `https://www.reallooks.in/`
   - `https://www.reallooks.in/services`
   - `https://www.reallooks.in/cuts`
   - `https://www.reallooks.in/crew`
   - `https://www.reallooks.in/about`
   - `https://www.reallooks.in/contact`
4. Remove any old `reallooks.vercel.app` or non-www sitemap submissions that triggered 308/host-mismatch errors.

---

## 2. Bing Webmaster Tools & Apple Business Connect
1. Open **Bing Webmaster Tools** → import your verified GSC property or verify `https://www.reallooks.in/`, and submit `https://www.reallooks.in/sitemap.xml`.
2. Claim/verify **Bing Places** and **Apple Business Connect** using the exact NAP from `GBP-OPTIMIZATION.md`.

---

## 3. Google Analytics 4 (GA4) Measurement ID
- `src/utils/analytics.ts` is already wired for privacy-safe conversion events (`appointment_click`, `appointment_submit`, `whatsapp_click`, `phone_click`, `directions_click`, `services_view`, `pricing_view`).
- Once you create your GA4 property and have your real `G-XXXXXXXXXX` Measurement ID, add the standard GA4 `<script async src="https://www.googletagmanager.com/gtag/js?id=G-...">` snippet in `index.html`. *(No fake measurement ID was added.)*

---

## 4. Google Business Profile & Directories
- Follow `GBP-OPTIMIZATION.md` to verify categories, hours, service descriptions, cover/interior/crew photos, and weekly posts.
- Audit **Justdial**, **Instagram**, and **Facebook** so the website URL points cleanly to `https://www.reallooks.in/` (with optional UTM parameters).
