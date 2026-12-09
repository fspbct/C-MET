import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import { useTheme } from '@mui/material/styles';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

/**
 * HeroCarousel
 * Split showcase carousel so official C-MET slide banners and lab photography
 * render crystal clear without dark gradients obscuring text or visuals.
 */
export default function HeroCarousel({ slides = [] }) {
  const theme = useTheme();
  const [active, setActive] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasNavigated, setHasNavigated] = useState(false);

  const count = slides.length;

  const handleNext = useCallback(() => {
    if (count === 0) return;
    setHasNavigated(true);
    setActive((prev) => (prev + 1) % count);
  }, [count]);

  const handlePrev = useCallback(() => {
    if (count === 0) return;
    setHasNavigated(true);
    setActive((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!isPlaying || count <= 1) return undefined;
    const timer = setInterval(handleNext, 5500);
    return () => clearInterval(timer);
  }, [isPlaying, count, handleNext]);

  if (count === 0) return null;

  const current = slides[active] || slides[0];
  const isExternal = current.link && current.link.startsWith('http');

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <Box
      component="section"
      role="region"
      aria-roledescription="carousel"
      aria-label="C-MET Highlights Carousel"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      sx={{
        position: 'relative',
        background: `radial-gradient(circle at 18% 25%, rgba(255, 255, 255, 0.1) 0%, transparent 45%),
          radial-gradient(circle at 82% 75%, rgba(230, 81, 0, 0.16) 0%, transparent 48%),
          linear-gradient(135deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.primary.main} 58%, ${theme.palette.secondary.main} 100%)`,
        color: theme.palette.common.white,
        py: { xs: 3, md: 4.5 },
        overflow: 'hidden',
        borderBottom: '3px solid',
        borderColor: 'secondary.main',
        '&:focus-visible': {
          outline: '3px solid #ffff00',
          outlineOffset: '-3px',
        },
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 2.5, md: 4 }} alignItems="center">
          {/* Left: High-contrast readable text & controls */}
          <Grid item xs={12} md={5}>
            <Box
              key={`text-${current.id || active}`}
              className={hasNavigated ? 'cmet-fade-in-up' : undefined}
              aria-live={isPlaying ? 'off' : 'polite'}
              sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  size="small"
                  label={`Slide ${active + 1} of ${count}`}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.16)',
                    color: '#ffffff',
                    fontWeight: 700,
                    letterSpacing: '0.03em',
                    border: '1px solid rgba(255,255,255,0.28)',
                  }}
                />
                <Chip
                  size="small"
                  label={isPlaying ? 'Auto-playing' : 'Paused'}
                  sx={{
                    bgcolor: isPlaying ? 'rgba(46, 125, 50, 0.35)' : 'rgba(230, 81, 0, 0.35)',
                    color: '#ffffff',
                    fontWeight: 600,
                    border: '1px solid rgba(255,255,255,0.22)',
                  }}
                />
              </Box>

              <Typography
                variant="h2"
                component="h2"
                sx={{
                  color: '#ffffff',
                  fontSize: { xs: '1.5rem', sm: '1.85rem', md: '2.1rem' },
                  lineHeight: 1.25,
                  textShadow: '0 1px 2px rgba(0,0,0,0.25)',
                }}
              >
                {current.title}
              </Typography>

              {current.caption && (
                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(255,255,255,0.92)',
                    fontSize: { xs: '1rem', md: '1.125rem' },
                    lineHeight: 1.65,
                  }}
                >
                  {current.caption}
                </Typography>
              )}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pt: 1, flexWrap: 'wrap' }}>
                {current.link && (
                  <Button
                    component={isExternal ? 'a' : Link}
                    href={current.link}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    variant="contained"
                    color="secondary"
                    size="large"
                    endIcon={isExternal ? <OpenInNewIcon /> : <ArrowForwardIcon />}
                    sx={{
                      fontWeight: 700,
                      px: 3,
                      py: 1.1,
                      boxShadow: 4,
                      '&:hover': { transform: 'translateY(-1px)', boxShadow: 6 },
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >
                    Read More
                  </Button>
                )}

                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    bgcolor: 'rgba(255,255,255,0.12)',
                    borderRadius: 99,
                    px: 1,
                    py: 0.4,
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <IconButton
                    size="small"
                    aria-label="Previous slide"
                    onClick={handlePrev}
                    sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                  >
                    <ChevronLeftIcon />
                  </IconButton>

                  <IconButton
                    size="small"
                    aria-label={isPlaying ? 'Pause slide rotation' : 'Start slide rotation'}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                  >
                    {isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
                  </IconButton>

                  <IconButton
                    size="small"
                    aria-label="Next slide"
                    onClick={handleNext}
                    sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                  >
                    <ChevronRightIcon />
                  </IconButton>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Right: Crystal-clear, completely unobscured image showcase */}
          <Grid item xs={12} md={7}>
            <Box
              key={`media-${current.id || active}`}
              className={hasNavigated ? 'cmet-slide-reveal' : undefined}
              sx={{
                position: 'relative',
                width: '100%',
                height: { xs: 230, sm: 320, md: 390 },
                bgcolor: '#ffffff',
                borderRadius: 2.5,
                p: { xs: 0.75, md: 1 },
                boxShadow: '0 18px 42px rgba(0, 0, 0, 0.35)',
                border: '2px solid rgba(255,255,255,0.85)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
                <Image
                  src={current.imageUrl}
                  alt={current.alt || current.title || 'C-MET highlight'}
                  fill
                  sizes="(max-width: 600px) 92vw, (max-width: 900px) 88vw, 660px"
                  priority={active === 0}
                  quality={75}
                  style={{
                    objectFit: 'contain',
                    borderRadius: '12px',
                  }}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Bottom Interactive Slide Indicators */}
        {count > 1 && (
          <Box
            role="tablist"
            aria-label="Select a highlight slide"
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1,
              mt: { xs: 2, md: 2.5 },
              flexWrap: 'wrap',
            }}
          >
            {slides.map((slide, idx) => {
              const isSelected = idx === active;
              return (
                <Box
                  key={slide.id || idx}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  onClick={() => {
                    setHasNavigated(true);
                    setActive(idx);
                  }}
                  sx={{
                    width: isSelected ? 30 : 12,
                    height: 12,
                    borderRadius: 6,
                    border: 'none',
                    cursor: 'pointer',
                    bgcolor: isSelected ? 'secondary.main' : 'rgba(255,255,255,0.45)',
                    transition: 'width 0.25s ease, background-color 0.25s ease',
                    '&:hover': {
                      bgcolor: isSelected ? 'secondary.light' : 'rgba(255,255,255,0.85)',
                    },
                  }}
                />
              );
            })}
          </Box>
        )}
      </Container>
    </Box>
  );
}
