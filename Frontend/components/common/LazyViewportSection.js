import React, { useState, useRef, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';

/**
 * LazyViewportSection
 * Defers mounting heavy below-the-fold sections & network image fetches until the user
 * scrolls near the section (IntersectionObserver) or interacts with it via pointer/focus.
 * Displays a smooth blurred shimmer placeholder while waiting to load.
 */
export default function LazyViewportSection({ children, minHeight = 320, cards = 3 }) {
  const [shouldMount, setShouldMount] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );
  const hostRef = useRef(null);

  useEffect(() => {
    if (shouldMount) return undefined;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '160px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMount]);

  if (shouldMount) {
    return <>{children}</>;
  }

  return (
    <Box
      ref={hostRef}
      onMouseEnter={() => setShouldMount(true)}
      onFocus={() => setShouldMount(true)}
      aria-busy="true"
      aria-label="Loading section content"
      className="cmet-lazy-blur-shell"
      sx={{
        minHeight,
        py: 5,
        borderTop: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Skeleton variant="text" width={280} height={38} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="48%" height={24} sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          {Array.from({ length: cards }).map((_, i) => (
            <Grid item xs={12} sm={6} md={12 / Math.min(4, cards)} key={i}>
              <Skeleton
                variant="rounded"
                height={Math.max(180, minHeight - 130)}
                sx={{ borderRadius: 2.5, filter: 'blur(1px)' }}
              />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
