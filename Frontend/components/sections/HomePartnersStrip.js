import React, { useState } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import SectionTitle from '@/components/common/SectionTitle';
import MarqueeTrack from '@/components/common/MarqueeTrack';
import ProgressiveImage from '@/components/common/ProgressiveImage';

const ECOSYSTEM_PARTNERS = [
  {
    id: 'cmet',
    abbr: 'C-MET',
    name: 'Centre for Materials for Electronics Technology',
    role: 'Lead Materials R&D Society · MeitY',
    logoUrl: '/images/partners/cmet.svg',
    href: '/about',
    external: false,
    accent: 'primary.main',
  },
  {
    id: 'meity',
    abbr: 'MeitY',
    name: 'Ministry of Electronics & Information Technology',
    role: 'Government of India',
    logoUrl: '/images/partners/meity.svg',
    href: 'https://www.meity.gov.in/',
    external: true,
    accent: 'secondary.main',
  },
  {
    id: 'cdac',
    abbr: 'C-DAC',
    name: 'Centre for Development of Advanced Computing',
    role: 'Digital Platform & Hosting Partner',
    logoUrl: '/images/partners/cdac.svg',
    href: 'https://www.cdac.in/',
    external: true,
    accent: 'primary.main',
  },
  {
    id: 'sameer',
    abbr: 'SAMEER',
    name: 'Society for Applied Microwave Electronics Engg. & Research',
    role: 'MeitY Sister R&D Ecosystem',
    logoUrl: '/images/partners/sameer.svg',
    href: 'https://www.sameer.gov.in/',
    external: true,
    accent: 'warning.main',
  },
  {
    id: 'digital-india',
    abbr: 'Digital India',
    name: 'National Portal & Digital India Ecosystem',
    role: 'india.gov.in · Citizen Gateway',
    logoUrl: '/images/partners/digital-india.svg',
    href: 'https://www.india.gov.in/',
    external: true,
    accent: 'secondary.main',
  },
  {
    id: 'nabl-rohs',
    abbr: 'NABL RoHS',
    name: 'NABL Accredited RoHS Testing & CoE E-Waste',
    role: 'ISO/IEC 17025 & Circular Recovery',
    logoUrl: '/images/partners/nabl-rohs.svg',
    href: '/services/rohs',
    external: false,
    accent: 'success.main',
  },
  {
    id: 'make-in-india',
    abbr: 'Tec-Verse',
    name: 'Tec-Verse & Indigenous Semiconductor Materials',
    role: 'Lab-to-Industry Transfer Network',
    logoUrl: '/images/partners/atmanirbhar-tecverse.svg',
    href: '/research/collaborations',
    external: false,
    accent: 'primary.main',
  },
];

/**
 * HomePartnersStrip
 * Continuous smooth marquee track showcasing C-MET's Institutional Partners & Ecosystem Logos.
 */
export default function HomePartnersStrip() {
  const [paused, setPaused] = useState(false);

  return (
    <Box
      component="section"
      aria-label="Institutional Partners and Branding Ecosystem"
      className="cmet-tech-surface"
      sx={{
        py: { xs: 5, md: 6.5 },
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <SectionTitle
          title="Institutional Partners & Ecosystem"
          subtitle="Collaborative scientific institutions, ministries, and national accreditation bodies powering C-MET"
          action={
            <IconButton
              size="small"
              aria-label={paused ? 'Play partners marquee' : 'Pause partners marquee'}
              onClick={() => setPaused((p) => !p)}
              sx={{
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
              }}
            >
              {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
            </IconButton>
          }
        />

        <MarqueeTrack
          items={ECOSYSTEM_PARTNERS}
          paused={paused}
          cardWidth={285}
          secondsPerCard={4}
          renderCard={(partner, _idx, { isClone }) => {
            const cardInner = (
              <Paper
                elevation={2}
                sx={{
                  p: 2.25,
                  height: '100%',
                  width: '100%',
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: 'divider',
                  borderBottom: '4px solid',
                  borderBottomColor: partner.accent,
                  bgcolor: 'background.paper',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  '&:hover': { boxShadow: 5, borderColor: 'primary.main' },
                }}
              >
                <Box>
                  <Box
                    sx={{
                      width: '100%',
                      height: 76,
                      borderRadius: 2,
                      bgcolor: '#f8fafc',
                      border: 1,
                      borderColor: 'divider',
                      p: 0.75,
                      mb: 1.5,
                      overflow: 'hidden',
                    }}
                  >
                    <ProgressiveImage
                      src={partner.logoUrl}
                      alt={isClone ? '' : `${partner.abbr} Partner Logo`}
                      height="100%"
                      objectFit="contain"
                      sx={{ bgcolor: '#f8fafc' }}
                    />
                  </Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, color: 'secondary.main', lineHeight: 1.3, mb: 0.5 }}
                  >
                    {partner.name}
                  </Typography>
                </Box>

                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.25 }}>
                  <Chip
                    label={partner.abbr}
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{ fontWeight: 800, height: 22 }}
                  />
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      {partner.role}
                    </Typography>
                    {partner.external && <OpenInNewIcon sx={{ fontSize: 14, color: 'primary.main' }} />}
                  </Stack>
                </Stack>
              </Paper>
            );

            return partner.external ? (
              <Box
                component="a"
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isClone ? -1 : undefined}
                sx={{ textDecoration: 'none', display: 'flex', width: '100%', height: '100%' }}
              >
                {cardInner}
              </Box>
            ) : (
              <NextLink href={partner.href} passHref legacyBehavior>
                <Box
                  component="a"
                  tabIndex={isClone ? -1 : undefined}
                  sx={{ textDecoration: 'none', display: 'flex', width: '100%', height: '100%' }}
                >
                  {cardInner}
                </Box>
              </NextLink>
            );
          }}
        />
      </Container>
    </Box>
  );
}
