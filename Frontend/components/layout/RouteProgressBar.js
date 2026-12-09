import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';

/**
 * Global Route Transition Lazy-Loading Indicator & Page Traffic Tracker
 * Displays a slim top progress bar while Next.js fetches page chunks / SSR props,
 * and records real page views for the Admin Analytics dashboard.
 */
export default function RouteProgressBar() {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);
  const lastTrackedRef = useRef('');

  useEffect(() => {
    let cancelled = false;
    let initialTimerId = null;
    let initialIdleId = null;

    const trackPage = (rawUrl) => {
      if (cancelled || typeof window === 'undefined' || typeof window.fetch !== 'function') return;
      const cleanPath = String(rawUrl || '/').split('?')[0].split('#')[0] || '/';
      if (!cleanPath.startsWith('/') || lastTrackedRef.current === cleanPath) return;
      lastTrackedRef.current = cleanPath;
      window
        .fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'page', path: cleanPath }),
          keepalive: true,
        })
        .catch(() => {});
    };

    if (router?.asPath) {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        initialIdleId = window.requestIdleCallback(() => trackPage(router.asPath), {
          timeout: 2500,
        });
      } else if (typeof window !== 'undefined') {
        initialTimerId = window.setTimeout(() => trackPage(router.asPath), 1500);
      }
    }

    const events = router?.events;
    if (!events || typeof events.on !== 'function') {
      return () => {
        cancelled = true;
        if (initialTimerId !== null && typeof window !== 'undefined') {
          window.clearTimeout(initialTimerId);
        }
        if (
          initialIdleId !== null &&
          typeof window !== 'undefined' &&
          typeof window.cancelIdleCallback === 'function'
        ) {
          window.cancelIdleCallback(initialIdleId);
        }
      };
    }

    const handleStart = () => setNavigating(true);
    const handleComplete = (url) => {
      setNavigating(false);
      trackPage(url);
    };
    const handleError = () => setNavigating(false);

    events.on('routeChangeStart', handleStart);
    events.on('routeChangeComplete', handleComplete);
    events.on('routeChangeError', handleError);

    return () => {
      cancelled = true;
      if (initialTimerId !== null && typeof window !== 'undefined') {
        window.clearTimeout(initialTimerId);
      }
      if (
        initialIdleId !== null &&
        typeof window !== 'undefined' &&
        typeof window.cancelIdleCallback === 'function'
      ) {
        window.cancelIdleCallback(initialIdleId);
      }
      events.off('routeChangeStart', handleStart);
      events.off('routeChangeComplete', handleComplete);
      events.off('routeChangeError', handleError);
    };
  }, [router]);

  if (!navigating) return null;

  return (
    <Box
      role="progressbar"
      aria-label="Loading page"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.tooltip + 10,
      }}
    >
      <LinearProgress color="warning" sx={{ height: 3 }} />
    </Box>
  );
}
