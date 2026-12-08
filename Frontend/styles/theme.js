import { createTheme, responsiveFontSizes } from '@mui/material/styles';

/**
 * C-MET Website Design Tokens & Material UI Theme
 * Derived from docs/design-tokens.md and legacy site https://cmet.gov.in/
 */

// 1. Light Theme Palette Tokens
export const lightPalette = {
  mode: 'light',
  primary: {
    main: '#284ed9', // Legacy primary blue
    light: '#5372e3',
    dark: '#1b38a6',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#031633', // Deep Govt Navy (Header top, Footer, Section headings)
    light: '#084298',
    dark: '#010a18',
    contrastText: '#ffffff',
  },
  warning: {
    main: '#d97706', // Gold / Amber (Notice & quick link cards)
    light: '#ffc107',
    dark: '#b45309',
    contrastText: '#000000',
  },
  success: {
    main: '#198754', // Green (Active tenders, valid certifications)
    light: '#20c997',
    dark: '#0f5132',
    contrastText: '#ffffff',
  },
  error: {
    main: '#dc3545', // Red (Urgent notices, closing soon, corrigendum)
    light: '#ea868f',
    dark: '#842029',
    contrastText: '#ffffff',
  },
  info: {
    main: '#0dcaf0',
    light: '#9dfbd7', // Legacy mint accent
    dark: '#087990',
    contrastText: '#000000',
  },
  background: {
    default: '#f8f9fa',
    paper: '#ffffff',
    subtle: '#f1f3f5',
    navyFooter: '#031633',
    topBar: '#021024',
  },
  text: {
    primary: '#1e293b',
    secondary: '#475569',
    muted: '#64748b',
    disabled: '#94a3b8',
    inverse: '#ffffff',
  },
  divider: '#e2e8f0',
};

// 2. High-Contrast Theme Palette Tokens (GIGW / Accessibility mode)
export const highContrastPalette = {
  mode: 'dark',
  primary: {
    main: '#ffff00', // High-contrast yellow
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
  warning: {
    main: '#ffff00',
    light: '#ffff66',
    dark: '#cccc00',
    contrastText: '#000000',
  },
  success: {
    main: '#00ff66',
    light: '#66ff99',
    dark: '#00cc44',
    contrastText: '#000000',
  },
  error: {
    main: '#ff4444',
    light: '#ff7777',
    dark: '#cc0000',
    contrastText: '#ffffff',
  },
  info: {
    main: '#00ffff',
    light: '#66ffff',
    dark: '#00cccc',
    contrastText: '#000000',
  },
  background: {
    default: '#000000',
    paper: '#121212',
    subtle: '#1e1e1e',
    navyFooter: '#000000',
    topBar: '#000000',
  },
  text: {
    primary: '#ffff00', // Yellow primary text on dark canvas
    secondary: '#ffffff', // White secondary text
    muted: '#ffff99',
    disabled: '#777777',
    inverse: '#000000',
  },
  divider: '#ffffff',
};

// 3. Typography & Scaling Generator
const getTypography = (fontScale = 1.0, locale = 'en') => {
  const scale = (size) => `${(size * fontScale).toFixed(2)}rem`;
  const isHindi = locale === 'hi';

  const fontFamilies = isHindi
    ? '"Noto Sans Devanagari", "Source Sans 3", "Noto Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    : '"Source Sans 3", "Noto Sans", "Noto Sans Devanagari", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  return {
    fontFamily: fontFamilies,
    htmlFontSize: 16,
    h1: {
      fontSize: scale(2.5), // ~40px
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: scale(2.0), // ~32px
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: scale(1.5), // ~24px
      fontWeight: 600,
      lineHeight: 1.35,
    },
    h4: {
      fontSize: scale(1.25), // ~20px
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: scale(1.125), // ~18px
      fontWeight: 600,
      lineHeight: 1.45,
    },
    h6: {
      fontSize: scale(1.0), // ~16px
      fontWeight: 600,
      lineHeight: 1.45,
    },
    body1: {
      fontSize: scale(1.08), // ~17.3px
      lineHeight: 1.68,
      letterSpacing: '0.01em',
    },
    body2: {
      fontSize: scale(0.96), // ~15.4px
      lineHeight: 1.6,
      letterSpacing: '0.01em',
    },
    button: {
      fontSize: scale(1.0), // ~16px
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.02em',
    },
    caption: {
      fontSize: scale(0.85), // ~13.6px
      lineHeight: 1.45,
    },
  };
};

/**
 * Builds an accessible, responsive MUI theme
 * @param {'light' | 'contrast'} mode - Color theme variant
 * @param {number} fontScale - Font scaling factor (0.875 for A-, 1.0 for A, 1.125 for A+)
 * @param {string} [locale='en'] - 'en' or 'hi'
 */
export function getTheme(mode = 'light', fontScale = 1.0, locale = 'en') {
  const isContrast = mode === 'contrast';
  const palette = isContrast ? highContrastPalette : lightPalette;

  let theme = createTheme({
    palette,
    typography: getTypography(fontScale, locale),
    shape: {
      borderRadius: 8,
    },
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 960,
        lg: 1280,
        xl: 1536,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            scrollBehavior: 'smooth',
          },
          body: {
            backgroundColor: palette.background.default,
            color: palette.text.primary,
          },
          '#main-content': {
            outline: 'none',
          },
          'a:focus-visible, button:focus-visible, [tabindex="0"]:focus-visible': {
            outline: isContrast ? '3px solid #ffff00' : '2px solid #284ed9',
            outlineOffset: '2px',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: isContrast ? '0 0 0 2px #ffffff' : '0 2px 4px rgba(0,0,0,0.1)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            border: isContrast ? '2px solid #ffffff' : '1px solid #e2e8f0',
            boxShadow: isContrast ? 'none' : '0 1px 3px rgba(0,0,0,0.06)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: isContrast ? '0 1px 0 #ffffff' : '0 1px 3px rgba(0,0,0,0.08)',
          },
        },
      },
      MuiLink: {
        defaultProps: {
          underline: 'hover',
        },
        styleOverrides: {
          root: {
            color: isContrast ? '#00ffff' : palette.primary.main,
            fontWeight: 500,
          },
        },
      },
    },
  });

  return responsiveFontSizes(theme);
}

// Default standard light theme
export const theme = getTheme('light', 1.0);
export default theme;
