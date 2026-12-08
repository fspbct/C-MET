# plan.md — C-MET Website Rebuild (Frontend First, JavaScript + MUI, Free AI)

Legend: ☐ todo · 🛑 checkpoint (stop for human review). Tick items as you finish.
Legacy site: https://cmet.gov.in/

## Phase 0 — Discovery & Setup (Day 1–2)

- [x] 0.1 Crawl https://cmet.gov.in/ (menus, sub-pages, PDFs, images); write `docs/sitemap.md` (full menu tree + page types).
- [x] 0.2 Content inventory → `docs/content-model.md`: notices/tenders/EOI/walk-in, DG message, R&D areas, labs (Pune/Hyderabad/Thrissur), RoHS services, CoE E-Waste, publications, patents, technologies, people, careers, RTI, gallery, contact.
- [x] 0.3 Design tokens (logo, colours, fonts, layout patterns) → `docs/design-tokens.md`.
- [x] 0.4 Scaffold: `npx create-next-app@latest` → **JavaScript, Pages Router, ESLint, no Tailwind, no TypeScript**; add `jsconfig.json` alias `@/*`.
- [x] 0.5 Install: `@mui/material @mui/icons-material @emotion/react @emotion/styled @mui/material-nextjs`, `next-i18next`, `fuse.js`, `msw`, Jest/Vitest + RTL, Playwright, Prettier, Husky, lint-staged.
- [x] 0.6 `.env.example` with `AI_MODE`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `AI_MODELS`, feature flags.
- 🛑 Checkpoint A: sitemap + content model + tokens approved.

## Phase 1 — Foundation (Day 3–5)

- [x] 1.1 MUI theme (`styles/theme.js`): palette, typography (Noto Sans / Noto Sans Devanagari), breakpoints, component overrides, high-contrast variant.
- [x] 1.2 `_app.js` / `_document.js` with MUI SSR cache, ThemeProvider, CssBaseline, i18n provider.
- [x] 1.3 i18n (en, hi), locale routing, `LanguageSwitcher`.
- [x] 1.4 Layout: AccessibilityBar (skip link, A-/A/A+, contrast, language), Header + MegaMenu (responsive Drawer on mobile), Footer, Breadcrumbs.
- [x] 1.5 Common components: PageHero, SectionTitle, NoticeTicker (marquee with pause), DataTable (search/sort/pagination), DocumentList, Gallery, TabsSection.
- [x] 1.6 `<Seo />`, 404/500 pages, `lib/api` + types.js (JSDoc) + MSW + seed JSON.
- 🛑 Checkpoint B: shell matches legacy structure.

## Phase 2 — Core Pages (Day 6–12)

- [x] 2.1 Home: hero/slider, notices ticker (tenders, EOI, walk-in), DG message, R&D highlights, labs cards, RoHS services banner, CoE E-Waste, quick links, stats.
- [x] 2.2 About: profile, vision/mission, history (est. 1990), organisation, governance, leadership.
- [x] 2.3 R&D areas (LTCC, energy materials, sensors, compound semiconductors, e-waste, etc.) — listing + detail template.
- [x] 2.4 Laboratories: Pune (HQ), Hyderabad, Thrissur — one page each (specialisations, facilities, contact).
- [x] 2.5 Services: RoHS testing facility (NABL, IEC 62321), characterization facilities, CoE E-Waste Management.
- [x] 2.6 Technologies / Technology transfer / EOI, Patents, Publications.
- [x] 2.7 Tenders, Careers/Walk-in, Circulars, RTI (filterable tables, PDF downloads, expiry badges).
- ☐ 2.8 News & Events, Gallery, Press.
- [x] 2.9 Contact (form UI with validation, map embed; submit mocked), policy pages (Privacy, Terms, Accessibility, Sitemap, Disclaimer).
- 🛑 Checkpoint C: all pages reachable; content parity reviewed.

## Phase 3 — Free AI Features (Day 13–18)

### 3A Multilingual

- [x] Translate all UI strings (en/hi); localised dates/numbers; hreflang; locale-aware sitemap.
- [x] `scripts/translate-content.js`: drafts Hindi translations of content JSON via the free LLM into `/data/_drafts/` for human review (never auto-publish).

### 3B Search + SEO

- [x] `scripts/build-search-index.js` → `public/search-index.json` (Fuse.js, weights).
- [x] `SearchDialog` (Ctrl+K), `/search` page, highlights, section filters, "did you mean".
- [x] sitemap.xml, robots.txt, JSON-LD, canonical, OG images.

### 3C Chatbot (free LLMs)

- [x] `lib/ai/provider.js`: fallback chain Gemini → Groq → OpenRouter(:free) → mock; config-driven model IDs; timeout + retry + 429 handling.
- [x] `lib/ai/retrieval.js` (top-k chunks from search index) and `prompts.js` (system prompt: answer only from context, cite sources, reply in user's language, refuse out-of-scope).
- [x] `/pages/api/chat` with streaming, input cap, per-IP rate limit, no PII logging.
- [x] `ChatWidget` (MUI Fab + Drawer/Dialog, lazy-loaded, accessible, suggested questions, language-aware).
- [x] Eval: 30 Q&A (en/hi) in `tests/chatbot-eval.md`.

### 3D Text-to-speech & voice

- [x] `ReadAloudButton` (speechSynthesis; voice by locale; play/pause/stop; read page main content or a chat reply).
- [x] `VoiceInputButton` (SpeechRecognition; feature-detected) for chat and search.
- [x] Graceful fallback when voices/recognition are unavailable (hide or show tooltip).
- 🛑 Checkpoint D: AI demo (chatbot, Hindi switch, search, read-aloud, voice input).

## Phase 4 — Quality & Hardening (Day 19–21)

- [x] 4.1 Lighthouse ≥ 90 (Home + 3 pages); optimise images/fonts, MUI tree-shaking, dynamic imports.
- [x] 4.2 jest-axe + manual keyboard/screen-reader pass; GIGW checklist.
- [x] 4.3 Playwright smoke: home, menu, language switch, search, chat (mock mode), read-aloud button, contact form.
- [x] 4.4 Security headers/CSP in `next.config.js`; secrets audit.
- [x] 4.5 README, `docs/handover.md`, `docs/content-gaps.md`, `docs/ai-demo-notes.md` (limits, risks, upgrade path).
- 🛑 Checkpoint E: Frontend release candidate / proposal demo.

## Phase 5 — Backend (separate plan after sign-off)

1. Node.js REST API (Express/Fastify), `/api/v1`, OpenAPI spec matching `lib/api`.
2. MongoDB schemas: News, Tender, Facility, Technology, Publication, Page, Admin, ChatLog (anonymised).
3. Auth (JWT + RBAC) for admin CMS; uploads to S3-compatible storage.
4. BullMQ + Redis: emails, search re-index, embeddings, tender expiry jobs.
5. express-rate-limit (Redis store), zod validation, helmet, CORS, pino logs.
6. Nginx: reverse proxy, compression, caching, TLS, edge rate-limit.
7. Swap `lib/api` to real endpoints; Fuse.js → Meilisearch/Atlas Search; chatbot → vector retrieval.
8. Move AI to production-grade: paid/approved LLM provider or self-hosted open model, data-residency review, Piper/cloud TTS.
9. CI/CD, Docker Compose, staging → production.

## Free-AI Demo Notes (for the proposal)

- Free tiers (Gemini via Google AI Studio, Groq, OpenRouter `:free`) have low rate limits that change often; prompts may be logged by providers → demo mode only, public site content only, no personal data.
- Keep `AI_MODE=mock` ready as a no-internet fallback for live presentations.
- Browser speech APIs depend on installed voices (Hindi voice availability varies by OS/browser; Chrome/Edge recommended for demo).
- Production needs: approved provider/hosting (MeitY/NIC guidance), SLA, logging policy, content-moderation, and content-rights confirmation.
