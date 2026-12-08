# C-MET Website Modern Rebuild — Engineering Handover & Migration Blueprint

> **Release Version**: 1.0.0-rc (Phase 1 Frontend Complete)  
> **Target Production Release**: Phase 5 (Full-Stack Backend & CMS Integration)  
> **Prepared For**: C-MET (MeitY, Government of India) Technical Engineering Team

---

## 1. System Overview & Architecture

The rebuild replaces the legacy Drupal-based C-MET portal (`https://cmet.gov.in/`) with a high-performance, accessible, and resilient Next.js application adhering strictly to **Guidelines for Indian Government Websites (GIGW v3)** and modern web standards.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          PRESENTATION LAYER                            │
│  Next.js (Pages Router) + Material UI (MUI v6) + next-i18next         │
│  - Accessibility Toolbar (A-/A/A+, High Contrast, Screen Reader Link)  │
│  - Responsive MegaMenu & Mobile Drawer                                 │
│  - Interactive AI Widgets (ChatAssistant, ReadAloud, VoiceInput)       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                       DATA & SERVICE ABSTRACTION                       │
│  /lib/api/ (Typed Data Client with small validation guards)           │
│  - getCentres(), getNotices(), getTenders(), getRndAreas()            │
│  - getDirectorGeneralMessage(), getStaffDirectory(), getCoEData()      │
└───────────────────┬────────────────────────────────┬───────────────────┘
                    │                                │
     [Phase 1: Active Ingestion]      [Phase 5: Seamless Drop-in]
                    │                                │
┌───────────────────▼───────────┐    ┌───────────────▼───────────────────┐
│         STATIC JSON           │    │          REST BACKEND             │
│  /data/*.json                 │    │  Node.js + Express / Fastify      │
│  - Validated JSDoc schemas    │    │  MongoDB (Mongoose)               │
│  - MSW for unit testing       │    │  BullMQ + Redis Job Queue         │
│  - Built-in Fuse.js indexing  │    │  express-rate-limit & Helmet      │
└───────────────────────────────┘    └───────────────────────────────────┘
```

---

## 2. Directory Layout & Key Modules

| Directory            | Core Purpose & Technical Responsibility                                                                                                                          |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pages/`             | All public routes (`/`, `/centres`, `/centres/[slug]`, `/search`) plus server-side endpoints (`/api/chat`). Uses `getStaticProps` with ISR (`revalidate: 3600`). |
| `components/layout/` | Government header, MegaMenu navigation, AccessibilityBar, Breadcrumbs, and Footer.                                                                               |
| `components/ai/`     | Grounded RAG ChatWidget, SearchDialog (Ctrl+K), ReadAloudButton (Web Speech TTS), VoiceInputButton.                                                              |
| `components/common/` | Reusable UI building blocks: PageHero, NoticeTicker, DataTable, DocumentList, Gallery, Seo.                                                                      |
| `lib/api/`           | Abstracted API layer (`centres.js`, `notices.js`, `tenders.js`, `rnd.js`, `types.js`).                                                                           |
| `lib/ai/`            | Fallback LLM cascade router (`provider.js`), top-$k$ search index retrieval (`retrieval.js`), prompt guardrails (`prompts.js`).                                  |
| `data/`              | Structured seed JSON records representing all C-MET laboratories, thrust areas, equipment, tenders, and notices.                                                 |
| `public/`            | Search index (`search-index.json`), bilingual locale files (`locales/{en,hi}/common.json`), national emblem, SVG icons.                                          |
| `tests/`             | Unit tests (`*.test.js`), axe accessibility audit (`a11y.test.js`), Playwright smoke tests (`smoke.spec.js`), and LLM benchmark (`chatbot-eval.md`).             |

---

## 3. Data Contract & Swapping Mock JSON for Phase 5 REST Backend

In Phase 1, all data fetching components invoke `/lib/api/` methods exclusively. **No React component imports JSON directly**.

### Step-by-Step Transition to REST Backend:

1. **Configure Environment Variable**:
   In `.env.local`:

   ```bash
   API_BASE_URL=https://api.cmet.gov.in/v1
   DATA_SOURCE=api  # toggles from 'mock' to 'api'
   ```

2. **Update `/lib/api/client.js`**:
   Replace static file readers with `fetch()` calls to the REST endpoints:
   ```javascript
   // lib/api/centres.js
   export async function getCentres() {
     if (process.env.DATA_SOURCE === 'api') {
       const res = await fetch(`${process.env.API_BASE_URL}/centres`, {
         headers: { 'X-API-Key': process.env.INTERNAL_API_SECRET },
       });
       if (!res.ok) throw new Error('Failed to fetch centres from backend');
       return res.json();
     }
     // Fallback to static JSON
     return centresData;
   }
   ```
   **Zero changes are required in `pages/` or `components/`**.

---

## 4. AI Capabilities & Zero-Cost Free-Tier Operational Guide

The AI architecture is engineered specifically for proposal demonstrations without incurring recurring cloud licensing fees:

1. **LLM Provider Waterfall (`/lib/ai/provider.js`)**:
   - Primary: **Google AI Studio (Gemini 1.5 Flash)** — free tier.
   - Secondary: **GroqCloud (`llama-3.1-8b-instant`)** — ultra-fast free tier.
   - Tertiary: **OpenRouter (`:free` endpoints)**.
   - Offline Fallback: Grounded mock synthesizer answering from retrieved chunks.
2. **Switching between Modes**:
   - Set `AI_MODE=mock` in `.env.local` to completely disable outbound LLM network requests (ideal for air-gapped demo environments or CI/CD).
   - Set `AI_MODE=live` to route live conversational queries.
3. **Retrieval-Augmented Generation (RAG)**:
   - Built at compile-time via `npm run prebuild` (`scripts/build-search-index.js`).
   - Slices page content into structured keywords and body excerpts with weighted Fuse.js scoring (`title: 0.5`, `keywords: 0.3`, `body: 0.2`).
4. **Speech Synthesis & Voice**:
   - Operates entirely on the client's browser through the W3C Web Speech API.
   - Sentence chunking prevents Chromium speech buffer dropouts.
   - Detects `hi-IN` and `en-IN` installed voices automatically.

---

## 5. Security & Compliance Checklist

- [x] **Content-Security-Policy (CSP)** configured in `next.config.js`.
- [x] **HSTS (`Strict-Transport-Security`)** enabled with `max-age=63072000; includeSubDomains; preload`.
- [x] **Clickjacking Protection**: `X-Frame-Options: SAMEORIGIN`.
- [x] **MIME Sniffing Prevention**: `X-Content-Type-Options: nosniff`.
- [x] **Permissions Policy**: Camera & Geolocation disabled (`()`), Microphone allowed for self (`microphone=self`).
- [x] **Rate Limiting**: Sliding window per-IP rate limiter in `/pages/api/chat.js` (max 20 requests per minute).
- [x] **Zero Secrets in Client Bundle**: All API keys (`GEMINI_API_KEY`, `GROQ_API_KEY`) accessed strictly in server contexts (`/pages/api/`).

---

## 6. Phase 5 Backend Roadmap Recommendation

When transitioning to the production backend:

1. **API Framework**: Fastify or Express with input validation via Zod / Joi.
2. **Database**: MongoDB replica set running on Gov-Cloud (NIC / MeghRaj) with Mongoose schemas matching `lib/api/types.js`.
3. **Admin CMS**: Headless CMS (Strapi / Payload CMS) for non-technical C-MET officers to publish tenders, notifications, walk-in interview notices, and annual reports.
4. **Worker Queue**: BullMQ + Redis for asynchronous PDF indexing, automated sitemap regeneration, and tender expiry alerts.
5. **Reverse Proxy & SSL**: Nginx with TLS 1.3, Let's Encrypt / NIC SSL certificate, and gzip/brotli static asset compression.
