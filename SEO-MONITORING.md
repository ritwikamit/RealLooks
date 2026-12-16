# SEO, Local Pack & Conversion Monitoring Plan

## 1. Priority Keywords to Track Weekly
Track **organic web results** and **Google Maps local-pack results** separately:
- `Best salon in Aurangabad Bihar`
- `Best salon in Aurangabad`
- `Best salon near me` *(test from Dani Bigha, 1 km, 2 km, 5 km radii)*
- `Best hairdresser near me`
- `Unisex salon in Aurangabad Bihar`
- `Hair salon in Aurangabad`
- `Bridal makeup in Aurangabad Bihar`
- `Keratin treatment in Aurangabad`
- `Hair Botox in Aurangabad`
- `Nanoplastia in Aurangabad`

---

## 2. Core Metrics Dashboard
- **Google Search Console (`https://www.reallooks.in/`):** Impressions, clicks, CTR, average position (branded vs. non-branded), indexed page count, Core Web Vitals (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1).
- **Google Business Profile Insights:** Profile views, Search vs. Maps split, calls, direction requests, website clicks.
- **Website Conversion Events (`src/utils/analytics.ts`):** `appointment_click`, `appointment_submit`, `whatsapp_click`, `phone_click`, `directions_click`, `services_view`, `pricing_view`, `review_link_click`, `social_profile_click`.

---

## 3. Multi-Point Google Maps Grid Check
Measure local-pack visibility at:
- **0 km (Dani Bigha / Vayuputra Fitness Club)**
- **1 km (Central Aurangabad)**
- **2 km (Outer city wards)**
- **5 km (Highway / approach roads)**
- **Regional catchment checks (Deo, Obra, Barun, Daudnagar)** for specialized bridal & hair treatment queries.
