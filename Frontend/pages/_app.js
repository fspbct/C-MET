import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import Head from 'next/head';
import { AppCacheProvider } from '@mui/material-nextjs/v14-pagesRouter';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { appWithTranslation } from 'next-i18next';
import { getTheme } from '@/styles/theme';
import RouteProgressBar from '@/components/layout/RouteProgressBar';
import '@/styles/globals.css';

// Context for global accessibility controls: contrast mode and font scaling
export const AccessibilityContext = createContext({
  contrastMode: 'light',
  toggleContrast: () => {},
  fontScale: 1.0,
  setFontScale: () => {},
  increaseFont: () => {},
  decreaseFont: () => {},
  resetFont: () => {},
});

export const useAccessibility = () => useContext(AccessibilityContext);

function MyApp(props) {
  const { Component, pageProps, router } = props;

  // Accessibility state: 'light' or 'contrast'
  const [contrastMode, setContrastMode] = useState('light');
  // Font scale: 0.875 (A-), 1.0 (A), 1.125 (A+)
  const [fontScale, setFontScale] = useState(1.0);

  // Restore user preferences from localStorage on client mount
  useEffect(() => {
    try {
      const savedContrast = localStorage.getItem('cmet_contrast_mode');
      if (savedContrast === 'contrast' || savedContrast === 'light') {
        setContrastMode(savedContrast);
      }
      const savedScale = parseFloat(localStorage.getItem('cmet_font_scale') || '1.0');
      if (!isNaN(savedScale) && savedScale >= 0.85 && savedScale <= 1.25) {
        setFontScale(savedScale);
      }
    } catch {
      // LocalStorage unavailable in SSR or restricted iframe
    }
  }, []);

  const toggleContrast = () => {
    setContrastMode((prev) => {
      const next = prev === 'light' ? 'contrast' : 'light';
      try {
        localStorage.setItem('cmet_contrast_mode', next);
      } catch {}
      return next;
    });
  };

  const increaseFont = () => {
    setFontScale((prev) => {
      const next = Math.min(1.15, +(prev + 0.1).toFixed(2));
      try {
        localStorage.setItem('cmet_font_scale', String(next));
      } catch {}
      return next;
    });
  };

  const decreaseFont = () => {
    setFontScale((prev) => {
      const next = Math.max(0.85, +(prev - 0.1).toFixed(2));
      try {
        localStorage.setItem('cmet_font_scale', String(next));
      } catch {}
      return next;
    });
  };

  const resetFont = () => {
    setFontScale(1.0);
    try {
      localStorage.setItem('cmet_font_scale', '1.0');
    } catch {}
  };

  // Build responsive MUI theme on change of contrastMode, fontScale, or locale
  const activeTheme = useMemo(
    () => getTheme(contrastMode, fontScale, router?.locale),
    [contrastMode, fontScale, router?.locale]
  );

  const accessibilityValue = useMemo(
    () => ({
      contrastMode,
      toggleContrast,
      fontScale,
      setFontScale,
      increaseFont,
      decreaseFont,
      resetFont,
    }),
    [contrastMode, fontScale]
  );

  return (
    <AppCacheProvider {...props}>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <title>CENTRE FOR MATERIALS FOR ELECTRONICS TECHNOLOGY (C-MET)</title>
      </Head>
      <AccessibilityContext.Provider value={accessibilityValue}>
        <ThemeProvider theme={activeTheme}>
          <CssBaseline />
          <RouteProgressBar />
          <Component {...pageProps} />
        </ThemeProvider>
      </AccessibilityContext.Provider>
    </AppCacheProvider>
  );
}

export default appWithTranslation(MyApp);
