# C-MET Website Modern Rebuild

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen.svg)](https://nodejs.org/)
[![Next.js](<https://img.shields.io/badge/Next.js-14%20(Pages%20Router)-black.svg>)](https://nextjs.org/)
[![Material UI](https://img.shields.io/badge/Material--UI-v6%2Fv7-blue.svg)](https://mui.com/)
[![License](https://img.shields.io/badge/License-Government%20of%20India%20Open%20Data-orange.svg)](<>)

Modern, accessible, and resilient rebuild of the official website for the **Centre for Materials for Electronics Technology (C-MET)**, an autonomous scientific society under the **Ministry of Electronics and Information Technology (MeitY), Government of India**.

Replicates the legacy portal (`https://cmet.gov.in/`) structure, visual identity, and content areas across its three specialized laboratories (**Pune HQ, Hyderabad, and Thrissur**), augmented with modern web standards, strict **GIGW (Guidelines for Indian Government Websites)** accessibility, and **100% free-tier AI capabilities**.

---

## 🏛️ Project Architecture & Tech Stack

The architecture is strictly separated into a **Frontend-First (Phase 1)** decoupled model:

- **Framework**: [Next.js](https://nextjs.org/) (Pages Router, `pages/` directory) with plain **JavaScript (ES2022) — No TypeScript**.
- **UI & Styling**: [Material UI (MUI)](https://mui.com/) with `@mui/material-nextjs` SSR-safe Emotion integration and `@mui/icons-material`. **No Tailwind CSS**.
- **Design Tokens**: Standard Indian Government saffron/navy palette (`#0B2545`, `#D35400`, `#138808`), full dark/high-contrast mode toggle, and dynamic text resizing (`A- / A / A+`).
- **Internationalization (i18n)**: `next-i18next` locale-based routing supporting **English (`en`)** and **Hindi (`hi`)** rendered with `Noto Sans Devanagari`.
- **Data Access Layer**: Clean API abstraction in `/lib/api/` consuming structured JSON schemas in `/data/` (swappable with Express/MongoDB REST backend in Phase 5 without UI changes).
- **Search Engine**: Client-side typo-tolerant weighted search ([Fuse.js](https://www.fusejs.io/)) indexing titles, keywords, and body text at build time (`scripts/build-search-index.js`).
- **AI Knowledge Assistant**: Free-tier multi-provider fallback router (`/lib/ai/provider.js`) cascading across **Google Gemini Free Tier $\rightarrow$ Groq $\rightarrow$ OpenRouter $\rightarrow$ Offline Grounded Mock**, backed by top-$k$ retrieval over portal documentation.
- **Speech & Voice**: Browser-native **W3C Web Speech API** (`window.speechSynthesis` and `SpeechRecognition`) with zero recurring cloud subscription costs.
- **Testing**: [Jest](https://jestjs.io/) + React Testing Library, `jest-axe` automated accessibility assertions, and [Playwright](https://playwright.dev/) end-to-end smoke tests.

---

## 📂 Directory Structure

```
/cmet
├── components/
│   ├── ai/            # ChatWidget, SearchDialog, ReadAloudButton, VoiceInputButton
│   ├── common/        # PageHero, NoticeTicker, DataTable, DocumentList, Seo
│   ├── layout/        # Header, MegaMenu, Footer, AccessibilityBar, Breadcrumbs
│   └── sections/      # LabCards, HomeHero, QuickLinks, StatsBanner
├── data/              # Structured JSON entities (centres, rnd, notices, tenders, staff)
├── docs/              # Sitemap, content model, design tokens, AI demo notes, handover
├── lib/
│   ├── ai/            # provider.js (LLM router), retrieval.js, prompts.js
│   ├── api/           # Data client abstraction & JSDoc models
│   ├── i18n.js        # Localization helpers
│   ├── seo.js         # JSON-LD & OpenGraph generator
│   └── utils.js       # Formatters (Indian Rupee, dates, numbers)
├── pages/             # Pages Router routes + /api/chat & /api/tts-config
│   ├── _app.js        # MUI Emotion cache, ThemeProvider, AccessibilityProvider
│   ├── _document.js   # SSR Emotion injection, GIGW meta tags
│   ├── index.js       # Homepage
│   ├── centres/       # /centres and /centres/[slug] laboratory detail pages
│   └── search.js      # Global faceted search page
├── public/            # Static assets, Indian emblem, /locales/{en,hi}, search-index.json
├── scripts/           # build-search-index.js, translate-content.js, run-lighthouse.js
├── styles/            # theme.js (light & high-contrast tokens)
└── tests/             # Unit tests, jest-axe a11y tests, smoke.spec.js (Playwright)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.17.0+ or v20.x
- **npm**: v9.x or later

### Installation

```bash
# Clone the repository
git clone https://github.com/cmet-rebuild/cmet-portal.git
cd cmet-portal

# Install dependencies
npm install
```

### Environment Configuration

Copy the example environment configuration:

```bash
cp .env.example .env.local
```

Key environment variables:

| Variable                      | Description                                     | Default / Mode        |
| :---------------------------- | :---------------------------------------------- | :-------------------- |
| `AI_MODE`                     | Set to `mock` for deterministic offline testing | `mock`                |
| `GEMINI_API_KEY`              | Google AI Studio free key                       | Optional in mock mode |
| `GROQ_API_KEY`                | GroqCloud API key (Llama 3 / Mixtral)           | Optional in mock mode |
| `OPENROUTER_API_KEY`          | OpenRouter API key for `:free` models           | Optional in mock mode |
| `NEXT_PUBLIC_FEATURE_CHATBOT` | Toggle floating AI assistant widget             | `true`                |
| `NEXT_PUBLIC_FEATURE_TTS`     | Toggle Read Aloud speech button                 | `true`                |
| `NEXT_PUBLIC_FEATURE_VOICE`   | Toggle microphone voice input                   | `true`                |

---

## 💻 Development & Build Scripts

```bash
# 1. Build the Fuse.js search index from /data and pages
npm run prebuild  # runs node scripts/build-search-index.js

# 2. Run local development server
npm run dev
# Open http://localhost:3000

# 3. Execute test suites (Unit & jest-axe accessibility)
npm test

# 4. Run Playwright end-to-end smoke test suite
npm run test:smoke

# 5. Build for production (SSG & ISR)
npm run build

# 6. Start production server
npm start
```

---

## ♿ Accessibility (GIGW & WCAG 2.1 AA)

The portal adheres strictly to the **Guidelines for Indian Government Websites (GIGW v3)**:

1. **Accessibility Toolbar**:
   - Dynamic font resizing (`A-` 85%, `A` 100%, `A+` 115%).
   - High-contrast mode toggle (`#000000` background with `#FFFF00` yellow links and `#FFFFFF` text).
   - "Skip to main content" link for keyboard and screen reader navigation.
2. **Accessible Landmarks**:
   - Verified semantic landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`).
   - Clean heading hierarchies (`h1` $\rightarrow$ `h2` $\rightarrow$ `h3`).
3. **Automated Testing**:
   - `tests/a11y.test.js` runs `jest-axe` across Header, MegaMenu, AccessibilityBar, Footer, and Page layouts with **zero violations**.

---

## 🤖 AI Feature Specifications (Zero Recurring Cost)

1. **Multilingual Architecture**:
   - English (`en`) and Hindi (`hi`) first-class routes (`/` and `/hi/`).
   - `scripts/translate-content.js` allows generating draft Hindi translations via free LLMs into `data/_drafts/` for human editorial review without overwriting published records.
2. **Grounded RAG Assistant**:
   - Queries are processed through a retrieval pipeline indexing the portal's content.
   - Guardrails reject out-of-scope queries and cite exact source links (`[1]`, `[2]`).
   - Streaming responses delivered through `/api/chat` with per-IP rate limiting.
3. **Browser Web Speech API**:
   - `ReadAloudButton` reads page content in natural chunks using the native OS speech synthesizer with Indian locale preference (`hi-IN` / `en-IN`).
   - `VoiceInputButton` provides hands-free speech-to-text querying via Chrome/Edge Web Speech recognition.

---

## 🔒 Security & Privacy

- Full security headers configured in `next.config.js`:
  - `Content-Security-Policy` with frame-ancestors, connect-src, and media-src restrictions.
  - `Strict-Transport-Security` (HSTS).
  - `X-Content-Type-Options: nosniff`.
  - `X-Frame-Options: SAMEORIGIN`.
  - `Permissions-Policy: microphone=self, camera=(), geolocation=()`.
- Server-side only handling of API keys; zero secrets in client bundles.
- No personal identifying information (PII) logged in API routes.

---

## 📄 License & Attribution

Designed and engineered for the **Centre for Materials for Electronics Technology (C-MET)**, Ministry of Electronics and Information Technology (MeitY), Government of India.
