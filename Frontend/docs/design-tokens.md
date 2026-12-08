# C-MET Design Tokens & UI Guidelines

> Sourced from the live C-MET legacy portal ([https://cmet.gov.in/](https://cmet.gov.in/)) and adapted for Material UI v6.  
> Following Rule §3 & §5: Centralized tokens in `styles/theme.js`, no inline hex codes, no Tailwind.

---

## 1. Color Palette Tokens

### 1.1 Light Theme (Standard Government Portal)

```javascript
export const lightPalette = {
  // Brand Primaries
  primary: {
    main: '#284ed9', // Legacy signature blue (active links, buttons, navbar)
    light: '#5372e3', // Hover tint
    dark: '#1b38a6', // Pressed / focused shade
    contrastText: '#ffffff',
  },

  // Government & Institutional Dark
  secondary: {
    main: '#031633', // Deep Govt Navy (top header bar, footer background)
    light: '#084298', // Accent navy
    dark: '#010a18', // Deep midnight
    contrastText: '#ffffff',
  },

  // Highlight & Notice Accents
  warning: {
    main: '#d97706', // Gold/Amber (Quick Links cards: Jobs, Tenders, EoI)
    light: '#ffc107', // Legacy bs-bg-warning
    dark: '#b45309',
    contrastText: '#000000',
  },

  // Status & Badges
  success: {
    main: '#198754', // Legacy green (active tenders, valid ISO/NABL badges)
    light: '#20c997',
    dark: '#0f5132',
    contrastText: '#ffffff',
  },
  error: {
    main: '#dc3545', // Urgent notices, deadline imminent, corrigenda
    light: '#ea868f',
    dark: '#842029',
    contrastText: '#ffffff',
  },
  info: {
    main: '#0dcaf0', // Informational callouts
    light: '#9dfbd7', // Legacy mint accent
    dark: '#087990',
    contrastText: '#000000',
  },

  // Surfaces & Backgrounds
  background: {
    default: '#f8f9fa', // Off-white canvas background
    paper: '#ffffff', // Card and container surface
    subtle: '#f1f3f5', // Secondary card & table header background
    navyFooter: '#031633', // Primary footer canvas
    topBar: '#021024', // Accessibility bar canvas
  },

  // Text Hierarchy
  text: {
    primary: '#1e293b', // High-legibility charcoal (WCAG AAA compliant on white)
    secondary: '#475569', // Secondary slate gray
    muted: '#64748b', // Timestamps, captions, breadcrumbs
    disabled: '#94a3b8',
    inverse: '#ffffff',
  },

  // Dividers & Outlines
  divider: '#e2e8f0',
  border: {
    subtle: '#cbd5e1',
    strong: '#94a3b8',
  },
};
```

---

### 1.2 High-Contrast Theme (GIGW & Accessibility Mode)

Aligned with the Government of India Guidelines for Websites (GIGW) high-contrast standard:

```javascript
export const highContrastPalette = {
  mode: 'dark',
  primary: {
    main: '#ffff00', // Vibrant Yellow on pure black
    light: '#ffff66',
    dark: '#cccc00',
    contrastText: '#000000',
  },
  secondary: {
    main: '#00ffff', // Cyan for interactive secondary elements
    light: '#66ffff',
    dark: '#00cccc',
    contrastText: '#000000',
  },
  background: {
    default: '#000000', // Solid black canvas
    paper: '#121212', // Elevated dark surfaces
    subtle: '#1e1e1e',
    navyFooter: '#000000',
    topBar: '#000000',
  },
  text: {
    primary: '#ffff00', // Yellow text
    secondary: '#ffffff', // White secondary text
    muted: '#ffff99',
    disabled: '#777777',
    inverse: '#000000',
  },
  divider: '#ffffff', // Distinct white borders
  action: {
    focus: 'rgba(255, 255, 0, 0.4)',
    hover: 'rgba(255, 255, 255, 0.1)',
  },
};
```

---

## 2. Typography Tokens

### 2.1 Font Families

- **English**: `"Source Sans 3", "Noto Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`  
  _(Legacy site uses Source Sans Pro; Noto Sans provides robust fallback)_
- **Hindi (Devanagari)**: `"Noto Sans Devanagari", "Noto Sans", sans-serif`
- **Monospace / Numerical Data**: `"Roboto Mono", "Fira Code", monospace`

### 2.2 Typographic Hierarchy & Scale

| Token     | Desktop Size     | Mobile Size      | Weight         | Line Height | Letter Spacing     |
| --------- | ---------------- | ---------------- | -------------- | ----------- | ------------------ |
| `h1`      | 36px (2.25rem)   | 28px (1.75rem)   | 700 (Bold)     | 1.25        | -0.02em            |
| `h2`      | 28px (1.75rem)   | 22px (1.375rem)  | 600 (SemiBold) | 1.3         | -0.01em            |
| `h3`      | 22px (1.375rem)  | 18px (1.125rem)  | 600 (SemiBold) | 1.35        | 0                  |
| `h4`      | 18px (1.125rem)  | 16px (1.0rem)    | 600 (SemiBold) | 1.4         | 0                  |
| `h5`      | 16px (1.0rem)    | 15px (0.9375rem) | 500 (Medium)   | 1.4         | 0                  |
| `body1`   | 16px (1.0rem)    | 15px (0.9375rem) | 400 (Regular)  | 1.6         | 0.01em             |
| `body2`   | 14px (0.875rem)  | 13.5px (0.84rem) | 400 (Regular)  | 1.55        | 0.01em             |
| `button`  | 15px (0.9375rem) | 14px (0.875rem)  | 600 (SemiBold) | 1.25        | 0.03em (Uppercase) |
| `caption` | 12.5px (0.78rem) | 12px (0.75rem)   | 400 (Regular)  | 1.4         | 0.02em             |

### 2.3 GIGW Dynamic Font Size Scaling

Under the accessibility toolbar:

- **A- (Reduced)**: Base `14px` (`87.5%`)
- **A (Normal)**: Base `16px` (`100%`)
- **A+ (Enlarged)**: Base `18px` (`112.5%`)

---

## 3. Spatial System & Breakpoints

### 3.1 Spacing Scale (8px Grid)

```javascript
theme.spacing(1)  = '8px'    // Compact margin, inner chip padding
theme.spacing(2)  = '16px'   // Standard card padding, gap between form controls
theme.spacing(3)  = '24px'   // Grid gutter, section separation on mobile
theme.spacing(4)  = '32px'   // Card group separation
theme.spacing(6)  = '48px'   // Section padding (top/bottom) on desktop
theme.spacing(8)  = '64px'   // Major page hero and milestone section padding
```

### 3.2 Responsive Breakpoints

- `xs`: `0px` (Compact phone portrait)
- `sm`: `600px` (Phone landscape / small tablet)
- `md`: `960px` (Tablet landscape / small laptop — triggers Mobile Drawer)
- `lg`: `1280px` (Desktop layout — displays full MegaMenu)
- `xl`: `1536px` (Wide desktop)
- `maxContainerWidth`: `1440px` (Contained grid max-width)

---

## 4. UI Component Patterns & Rules

### 4.1 Accessibility Toolbar

- **Height**: 38px
- **Background**: `#021024` (Dark govt navy)
- **Controls**:
  - `Skip to Main Content` link (hidden visually, visible on keyboard Tab focus)
  - Font size buttons: `A-`, `A`, `A+`
  - High Contrast switch: Sun / Moon or `Normal | Contrast` toggle
  - Language toggle: `English | हिन्दी`
  - Screen reader & Sitemap quick links

### 4.2 Branding Header Strip

- **Left**: National Emblem of India (Satyameva Jayate) + MeitY title
- **Center / Main**: Centre for Materials for Electronics Technology (C-MET) bilingual identity + est. 1990
- **Right**: G20 / Har Ghar Tiranga / Swachhata campaign or social media handles
- **Height**: 85px – 100px desktop, 70px mobile

### 4.3 MegaMenu Navigation Bar

- **Background**: `#284ed9` (Primary Blue)
- **Active / Hover State**: `#1b38a6` background with `2px` solid yellow/white bottom indicator
- **Dropdowns**: Elevated paper with subtle shadow, grouped multi-column mega panels for heavy categories ("About", "Services", "Facilities")
- **Mobile**: Swipeable / modal Drawer with collapsible list accordions

### 4.4 Urgent Notice Ticker (Marquee)

- **GIGW Requirement**: Must have a visible **Pause / Play** toggle button for screen reader and motion accessibility
- **Styling**: `#fff4f4` soft red or `#fffbeb` soft amber background with bold "LATEST ANNOUNCEMENTS" tag

### 4.5 Data Tables (Tenders, Jobs, Staff)

- **Header**: `#031633` background with white text or subtle `#f1f3f5` with bold headers
- **Rows**: Alternating zebra striping (`#ffffff` and `#f8f9fa`)
- **Interactions**: Client-side instant search, category dropdown filter, sortable columns, and responsive horizontal scroll on viewports `< 768px`

### 4.6 Cards & Elevation

- **Border Radius**: `8px` (`0.5rem`)
- **Default Elevation**: `0 1px 3px rgba(0,0,0,0.08)`
- **Hover Elevation**: `0 8px 16px -2px rgba(0,0,0,0.12)`, `translateY(-3px)` transition

### 4.7 Footer Structure

- **Upper Footer**: 4 Columns (`Explore C-MET`, `Website Policies`, `Useful Links`, `Contact Information`) on `#031633`
- **Lower Sub-Footer**: `#010a18` with Copyright, Web Information Manager notice, Visitor Counter, Last Updated timestamp, and NIC/GIGW certification marks.
