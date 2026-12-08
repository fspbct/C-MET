import React from 'react';
import NextLink from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';

/**
 * Government Identity Header Strip
 * Features National Emblem, MeitY bilingual identity, C-MET emblem and typography.
 */
export default function Header() {
  const { t, i18n } = useTranslation('common');
  const isHindi = i18n.language === 'hi';

  return (
    <Box
      component="header"
      sx={{
        bgcolor: 'background.paper',
        py: { xs: 1.5, md: 2 },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2}
        >
          {/* Left / Primary Branding: National Emblem & C-MET Logo */}
          <NextLink href="/" passHref legacyBehavior>
            <Box
              component="a"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1.5, md: 2.5 },
                textDecoration: 'none',
                color: 'inherit',
                cursor: 'pointer',
              }}
            >
              {/* C-MET Logo from official legacy assets */}
              <Box
                sx={{
                  position: 'relative',
                  width: { xs: 60, md: 75 },
                  height: { xs: 60, md: 75 },
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                <Image
                  src="https://cmet.gov.in/sites/default/files/cmetlogo-small1_1.png"
                  alt="C-MET Logo"
                  width={75}
                  height={75}
                  priority
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </Box>

              {/* Bilingual Title & Ministry affiliation */}
              <Box>
                <Typography
                  variant="h5"
                  component="div"
                  sx={{
                    fontWeight: 700,
                    color: 'primary.main',
                    lineHeight: 1.2,
                    fontSize: { xs: '1.05rem', sm: '1.25rem', md: '1.45rem' },
                    letterSpacing: '-0.01em',
                  }}
                >
                  {isHindi
                    ? 'इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र (सी-मेट)'
                    : 'Centre for Materials for Electronics Technology (C-MET)'}
                </Typography>

                <Typography
                  variant="body2"
                  component="div"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                    fontSize: { xs: '0.8rem', md: '0.9rem' },
                    mt: 0.25,
                  }}
                >
                  {isHindi
                    ? 'इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय (MeitY), भारत सरकार'
                    : 'Ministry of Electronics and Information Technology (MeitY), Government of India'}
                </Typography>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                  <Chip
                    label={t('site.established')}
                    size="small"
                    variant="outlined"
                    color="primary"
                    sx={{
                      height: 20,
                      fontSize: '0.68rem',
                      fontWeight: 600,
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.muted', display: { xs: 'none', sm: 'inline' } }}
                  >
                    Pune (HQ) • Hyderabad • Thrissur
                  </Typography>
                </Stack>
              </Box>
            </Box>
          </NextLink>

          {/* Right: National Emblem / Campaign Badge */}
          <Box
            sx={{
              display: { xs: 'none', lg: 'flex' },
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box sx={{ textAlign: 'right' }}>
              <Typography
                variant="caption"
                sx={{ display: 'block', fontWeight: 600, color: 'text.secondary' }}
              >
                {isHindi ? 'प्रयोगशालाएं' : 'R&D Laboratories'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.muted' }}>
                Pune | Hyderabad | Thrissur
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
