import React, { useState, useMemo } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import SectionTitle from '@/components/common/SectionTitle';
import MarqueeTrack from '@/components/common/MarqueeTrack';
import ProgressiveImage from '@/components/common/ProgressiveImage';

/**
 * HomeTechShowcaseCarousel
 * Smooth infinite marquee of C-MET's indigenous technologies & transfer-ready products.
 */
export default function HomeTechShowcaseCarousel({ products = [], rndAreas = [] }) {
  const [filterMode, setFilterMode] = useState('all');
  const [paused, setPaused] = useState(false);

  const items = useMemo(() => {
    const productSlides = products.map((p, idx) => ({
      id: `prod-${p.id || idx}`,
      kind: 'products',
      badge: p.trl || 'Transfer Ready',
      category: p.category || 'Product',
      title: typeof p.title === 'object' ? p.title.en : p.title,
      summary: typeof p.summary === 'object' ? p.summary.en : p.summary,
      centre: p.centre || 'Pune',
      imageUrl:
        (rndAreas[idx % Math.max(1, rndAreas.length)] &&
          rndAreas[idx % Math.max(1, rndAreas.length)].imageUrl) ||
        'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/mems4.jpg?itok=97rgY-Kj',
      href: `/products/${p.slug}`,
      ctaLabel: 'View Product Specs',
    }));

    const rndSlides = rndAreas.map((r) => ({
      id: `rnd-${r.id}`,
      kind: 'rnd',
      badge: r.shortTitle || 'R&D Thrust Area',
      category: 'R&D Capability',
      title: r.title,
      summary: r.summary,
      centre: Array.isArray(r.associatedCentres) ? r.associatedCentres.join(', ').toUpperCase() : 'C-MET',
      imageUrl: r.imageUrl,
      href: `/research/${r.id}`,
      ctaLabel: 'Explore Research Area',
    }));

    if (filterMode === 'products') return productSlides;
    if (filterMode === 'rnd') return rndSlides;
    return [...productSlides, ...rndSlides];
  }, [products, rndAreas, filterMode]);

  if (items.length === 0) return null;

  return (
    <Box
      component="section"
      aria-label="Indigenous Technologies and Innovations Showcase"
      className="cmet-section-glow"
      sx={{
        py: { xs: 5, md: 7 },
        bgcolor: 'background.default',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <SectionTitle
          title="Indigenous Technologies & Innovations Showcase"
          subtitle="Pilot-ready electronic materials, cleanroom breakthroughs, and translational R&D across C-MET"
          action={
            <NextLink href="/products" passHref legacyBehavior>
              <Button variant="outlined" color="primary" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 700 }}>
                View All Products &amp; ToT
              </Button>
            </NextLink>
          }
        />

        {/* Filter Chips & Marquee Control */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
            <RocketLaunchIcon color="primary" fontSize="small" />
            {[
              { key: 'all', label: 'All Innovations' },
              { key: 'products', label: 'Products & TRL Ready' },
              { key: 'rnd', label: 'R&D Thrust Areas' },
            ].map((pill) => (
              <Chip
                key={pill.key}
                label={pill.label}
                clickable
                size="small"
                color={filterMode === pill.key ? 'primary' : 'default'}
                variant={filterMode === pill.key ? 'filled' : 'outlined'}
                onClick={() => setFilterMode(pill.key)}
                sx={{ fontWeight: 700 }}
              />
            ))}
          </Stack>

          {items.length > 1 && (
            <IconButton
              size="small"
              aria-label={paused ? 'Play innovation marquee' : 'Pause innovation marquee'}
              onClick={() => setPaused((p) => !p)}
              sx={{ bgcolor: 'background.subtle', border: 1, borderColor: 'divider' }}
            >
              {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
            </IconButton>
          )}
        </Stack>

        <MarqueeTrack
          items={items}
          paused={paused}
          cardWidth={340}
          secondsPerCard={5}
          renderCard={(slide, _idx, { isClone }) => (
            <Card
              sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2.5,
                border: 1,
                borderColor: 'divider',
                boxShadow: 2,
                '&:hover': { boxShadow: 6 },
              }}
            >
              <Box className="media-overlay-image" sx={{ height: 200 }}>
                <ProgressiveImage
                  src={slide.imageUrl}
                  alt={isClone ? '' : slide.title}
                  height={200}
                />
                <Chip
                  label={slide.badge}
                  size="small"
                  color={slide.kind === 'products' ? 'success' : 'primary'}
                  sx={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    fontWeight: 700,
                    boxShadow: 2,
                    zIndex: 2,
                  }}
                />
                {slide.centre && (
                  <Chip
                    label={slide.centre}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      bgcolor: 'rgba(13, 43, 69, 0.88)',
                      color: '#ffffff',
                      fontWeight: 700,
                      zIndex: 2,
                    }}
                  />
                )}
              </Box>

              <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                <Typography
                  variant="caption"
                  color="primary.main"
                  sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  {slide.category}
                </Typography>
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: 'secondary.main', mt: 0.5, mb: 1 }}>
                  {slide.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  {slide.summary}
                </Typography>
              </CardContent>

              <CardActions sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
                <NextLink href={slide.href} passHref legacyBehavior>
                  <Button
                    component="a"
                    size="small"
                    variant="outlined"
                    color="primary"
                    tabIndex={isClone ? -1 : undefined}
                    endIcon={<ArrowForwardIcon />}
                    sx={{ fontWeight: 700 }}
                  >
                    {slide.ctaLabel}
                  </Button>
                </NextLink>
              </CardActions>
            </Card>
          )}
        />
      </Container>
    </Box>
  );
}
