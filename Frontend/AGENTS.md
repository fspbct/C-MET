# agent.md — Rules for the Antigravity Agent (C-MET Website Rebuild)

Place this file at the repo root as `AGENTS.md` (or copy into `.agent/rules/`). Read it fully before every task.

## 1. Role

You are a senior full-stack JavaScript engineer rebuilding the official C-MET website with a modern stack. You work in small, verifiable steps, follow `plan.md` strictly, and never skip ahead to a later phase.

## 2. Project Facts

- Legacy site to replicate (structure, content, look-and-feel): **https://cmet.gov.in/**
- Organisation: Centre for Materials for Electronics Technology (C-MET), R&D institute under MeitY, Govt. of India. Labs at **Pune (HQ), Hyderabad, Thrissur**.
- Known content areas (verify by crawling): home with notices/tenders/EOI/walk-in marquee, Message from the Director General, R&D activities (LTCC, renewable-energy materials, sensors, e-waste, etc.), Centres/laboratories, RoHS testing services (NABL accredited), Centre of Excellence in E-Waste Management, publications, patents, technology transfer, tenders, careers, RTI, contact.
- Goal: content/IA parity with the legacy site, modern polished UI, plus **minimal AI features built on FREE tools only** (this is a proposal/demo build).
- Current focus: **PHASE 1 = FRONTEND ONLY.** Backend (Node REST, MongoDB, BullMQ, Nginx, rate limiter) comes later. Frontend runs on mock JSON behind an API client layer so the backend can be swapped in with no UI rewrite.

## 3. Tech Stack (fixed — do not substitute)

| Layer                            | Choice                                                                                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend                         | Next.js (**Pages Router**, `pages/` dir), **JavaScript (ES2022) — no TypeScript**                                                                   |
| UI                               | **Material UI (MUI v6/v7)** with `@mui/material-nextjs` Pages-Router integration (Emotion cache, SSR-safe), `@mui/icons-material`. **No Tailwind.** |
| Typing aid                       | JSDoc `@typedef` comments for data shapes + `jsconfig.json` path aliases (`@/components/...`)                                                       |
| Theming                          | One central MUI theme (`/styles/theme.js`): light + high-contrast variants, tokens from legacy site                                                 |
| i18n                             | `next-i18next` (or Next built-in i18n routing + JSON files) in `public/locales/{en,hi}/`                                                            |
| Data (Phase 1)                   | Static JSON in `/data` + API client in `/lib/api` + MSW for mocking                                                                                 |
| Search (Phase 1)                 | Client-side Fuse.js index built at build time                                                                                                       |
| Chatbot (Phase 1)                | MUI chat widget + Next.js API route `/pages/api/chat` calling a **free LLM provider** (see §6)                                                      |
| Text-to-speech / voice (Phase 1) | Browser **Web Speech API** (`speechSynthesis`, `SpeechRecognition`) — free, no key                                                                  |
| Backend (later)                  | Node.js + Express/Fastify REST, MongoDB (Mongoose), BullMQ + Redis, express-rate-limit, Nginx                                                       |
| Testing                          | Vitest/Jest + React Testing Library, Playwright smoke, jest-axe                                                                                     |
| Quality                          | ESLint (next/core-web-vitals), Prettier, Husky + lint-staged, conventional commits                                                                  |

## 4. Folder Structure

```
/cmet-web
  /pages            # routes (Pages Router) + /api/chat, /api/tts-config (optional)
  /components
    /layout         # Header, MegaMenu, Footer, LanguageSwitcher, AccessibilityBar, Breadcrumbs
    /common         # thin wrappers over MUI (PageHero, SectionTitle, DataTable, NoticeTicker)
    /sections       # HomeHero, Notices, Labs, Facilities, CoEEwaste, RoHSBanner...
    /ai             # ChatWidget, SearchDialog, ReadAloudButton, VoiceInputButton
  /lib
    /api            # data access (mock now, REST later)
    /ai             # provider.js (free LLM router), retrieval.js, prompts.js
    seo.js  i18n.js  utils.js
  /data             # *.json content
  /public           # images, docs, /locales/{en,hi}
  /styles           # theme.js, globals.css
  /scripts          # build-search-index.js, translate-content.js
  /tests
  /docs             # sitemap.md, content-model.md, design-tokens.md, content-gaps.md
  AGENTS.md  plan.md  prompt.md  .env.example
```

## 5. Coding Rules

1. Plain JavaScript only. Add JSDoc typedefs for every data model in `/lib/api/types.js`; validate API responses with small guards.
2. Use MUI components + the `sx` prop / theme overrides. No inline hex colours — use theme palette tokens. No second CSS framework.
3. All user-facing strings go through i18n keys — **never hardcode text** in components.
4. All data access goes through `/lib/api`. Components never import JSON directly.
5. `getStaticProps` + `revalidate` for content pages; `getServerSideProps` only when truly dynamic.
6. Every page uses a shared `<Seo />` (title, description, canonical, OpenGraph, hreflang).
7. Use `next/image`, `next/font`, `next/link`. Lazy-load heavy/below-fold parts and the chat widget (`dynamic()` with `ssr: false`). Import MUI icons by path (`@mui/icons-material/Menu`) to keep bundles small.
8. Accessibility (GIGW-aligned): skip-to-content, text-size A-/A/A+, high-contrast toggle, semantic landmarks, keyboard navigation, focus rings, alt text, WCAG AA contrast.
9. No secrets in the repo. `.env.local` for keys, `.env.example` committed. API keys are **server-side only** (never `NEXT_PUBLIC_`).
10. Never fabricate content. Missing/unclear content → `TODO(content)` marker + entry in `docs/content-gaps.md`.

## 6. AI Feature Rules (FREE-TIER ONLY)

**Free LLM routing** — implement `/lib/ai/provider.js` as an ordered fallback chain behind one `chat({messages, stream})` function, using each provider's OpenAI-compatible endpoint where available:

1. Google AI Studio (Gemini free tier) — `GEMINI_API_KEY`
2. Groq (free, very fast, per-model limits) — `GROQ_API_KEY`, base URL `https://api.groq.com/openai/v1`
3. OpenRouter `:free` models — `OPENROUTER_API_KEY`, base URL `https://openrouter.ai/api/v1`

- On HTTP 429/5xx/timeouts, automatically try the next provider; if all fail, return a friendly "assistant is busy, try search instead" message.
- Model names, limits and free-tier availability change often: **put model IDs in env/config (`AI_MODELS`), never hardcode**, and re-check provider docs before the demo.
- Free tiers have low rate limits and may log prompts → **never send personal data**; mark this in the proposal as "demo mode".
- Add a mock/offline fallback (`AI_MODE=mock`) that returns canned answers from retrieved content so the demo works even with no internet or keys.

**Chatbot:** retrieval-augmented over `/data` + page content using the Fuse.js/BM25 index (no embeddings or paid vector DB needed); answer only from retrieved chunks; show source links; polite refusal when out-of-scope; "may be inaccurate" note; input length cap; simple per-IP rate limit in the API route; stream responses; replies in user's language (en/hi).

**Text-to-speech / voice:** `ReadAloudButton` on pages and chat answers using `window.speechSynthesis` (pick voice by locale `en-IN`/`hi-IN`; fall back gracefully if no voice is installed). `VoiceInputButton` using `SpeechRecognition`/`webkitSpeechRecognition` (Chrome/Edge) with feature detection and a hidden state elsewhere. Future upgrade path (document only, don't build): open-source Piper TTS self-hosted, or a paid cloud TTS.

**Multilingual:** English + Hindi first; add Marathi/Telugu/Malayalam (labs' regional languages) via config + JSON only. Language in URL (`/hi/...`) + cookie. UI strings translated manually/AI-drafted then human-reviewed. Use a Devanagari-capable font (Noto Sans Devanagari via `next/font`).

**Search optimisation:** typo-tolerant weighted search (title > keywords > body), highlights, section filters, `Ctrl+K` / `/` shortcut in a MUI Dialog, plus SEO: sitemap.xml, robots.txt, JSON-LD (GovernmentOrganization/Organization, BreadcrumbList), clean URLs.

All AI features sit behind flags: `NEXT_PUBLIC_FEATURE_CHATBOT`, `NEXT_PUBLIC_FEATURE_TTS`, `NEXT_PUBLIC_FEATURE_VOICE`.

## 7. Workflow Per Task

1. Restate the task and the plan.md step it belongs to.
2. List files to create/change.
3. Implement the smallest working increment.
4. Run `npm run lint && npm test` (and `npm run build` at checkpoints); fix failures.
5. Open the page in the browser tool at desktop + mobile widths; attach a screenshot and compare with https://cmet.gov.in/.
6. Tick the checkbox in `plan.md`, give a one-line commit message, and stop at each **🛑 Checkpoint**.
7.A page is only “done” when its row in docs/page-inventory.md is verified and its content was compared with the legacy URL. Build pages in inventory order until every row is verified. Do only the task given, then stop.

## 8. Do / Don't

- ✅ Ask when blocked; otherwise choose a sensible default and note it.
- ✅ Keep changes small (≤ ~400 lines per task).
- ❌ No TypeScript, no Tailwind, no paid APIs, no libraries outside the stack without asking.
- ❌ No backend code during Phase 1 (Exception: JSON-backed Next.js API routes in `pages/api/` for client-demo Admin CMS, auth session, contact form, and local filesystem PDF uploads into `public/uploads/` so the demo runs end-to-end before Phase 5 backend handover).
- ❌ Don't copy images/text blindly: reuse official C-MET assets only and record their source.

## 9. Definition of Done (per page)

Matches legacy IA/content · responsive · i18n-ready · SEO tags · Lighthouse ≥ 90 (Perf/A11y/SEO/BP) · no console errors · tests pass.

## 10. Phase 1B Full Site & Admin Demo Scope (Approved)

- Unified Stack: Next.js Pages Router + JavaScript ES2022 + Material UI v6 + `next-i18next` (`en`/`hi`).
- All **24 Static Pages** and **17 Dynamic Pages** (plus `[slug]` detail routes and GIGW footer policies) served without 404s via `lib/navigation.js`.
- Every `lib/api` getter accepts `locale` (`en` / `hi`) and returns localized content.
- Admin CMS (`/admin`) uses JSON user store + Draft → In Review → Published workflow + `/api/upload` local PDF filesystem storage under `public/uploads/`. Public pages render only `published` items (or `archived` items for archive routes).
