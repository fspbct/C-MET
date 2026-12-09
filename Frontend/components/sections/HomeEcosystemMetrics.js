import React from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ScienceIcon from '@mui/icons-material/Science';
import VerifiedIcon from '@mui/icons-material/Verified';
import HubIcon from '@mui/icons-material/Hub';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const METRIC_CARDS = [
  {
    icon: <HubIcon fontSize="medium" />,
    value: '3',
    label: 'R&D Laboratories',
    detail: 'Pune (HQ) · Hyderabad · Thrissur',
    accent: 'primary.main',
  },
  {
    icon: <AccountBalanceIcon fontSize="medium" />,
    value: '1990',
    label: 'Established Under MeitY',
    detail: '35+ Years of Deep-Tech Materials Research',
    accent: 'secondary.main',
  },
  {
    icon: <ScienceIcon fontSize="medium" />,
    value: 'TRL 7-8',
    label: 'Indigenous Technologies',
    detail: 'LTCC · 7N Metals · Sensors · Energy',
    accent: 'warning.main',
  },
  {
    icon: <VerifiedIcon fontSize="medium" />,
    value: 'NABL & CoE',
    label: 'National Testing & Recovery',
    detail: 'RoHS Certification & E-Waste Pilot Plants',
    accent: 'success.main',
  },
];

/**
 * HomeEcosystemMetrics
 * Tec-Verse-inspired institutional highlights & impact KPI counters
 * preserving C-MET's palette and contrast accessibility.
 */
export default function HomeEcosystemMetrics() {
  return (
    <Box
      component="section"
      aria-label="C-MET Ecosystem Highlights & Impact"
      className="cmet-tech-surface"
      sx={{
        py: { xs: 4.5, md: 6 },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} lg={5}>
            <Stack spacing={2}>
              <Chip
                icon={<AccountBalanceIcon />}
                label="MeitY Indigenous Electronics Materials Mission"
                color="primary"
                variant="outlined"
                sx={{ alignSelf: 'flex-start', fontWeight: 700, bgcolor: 'background.paper' }}
              />
              <Typography
                variant="h3"
                component="h2"
                sx={{ fontWeight: 800, color: 'secondary.main', lineHeight: 1.25 }}
              >
                Connecting Deep-Tech Materials Research with Indian Industry
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                From pilot-scale LTCC multilayer substrates and ultra-pure 7N semiconductors to NABL-accredited
                RoHS compliance and circular e-waste recovery, C-MET powers India&apos;s self-reliance across strategic
                electronics supply chains.
              </Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ pt: 0.5 }}>
                <NextLink href="/about" passHref legacyBehavior>
                  <Button variant="contained" color="primary" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 700 }}>
                    Explore C-MET Ecosystem
                  </Button>
                </NextLink>
                <NextLink href="/services/technology" passHref legacyBehavior>
                  <Button variant="outlined" color="secondary" sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>
                    Technology Transfer (ToT)
                  </Button>
                </NextLink>
              </Stack>
            </Stack>
          </Grid>

          <Grid item xs={12} lg={7}>
            <Grid container spacing={2.5}>
              {METRIC_CARDS.map((card) => (
                <Grid item xs={12} sm={6} key={card.label}>
                  <Paper
                    elevation={2}
                    className="cmet-interactive-card"
                    sx={{
                      p: 2.75,
                      height: '100%',
                      borderRadius: 2.5,
                      bgcolor: 'background.paper',
                      border: 1,
                      borderColor: 'divider',
                      borderTop: '4px solid',
                      borderTopColor: card.accent,
                      '&:hover': { boxShadow: 5 },
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.25 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          bgcolor: 'background.subtle',
                          color: card.accent,
                          display: 'flex',
                        }}
                      >
                        {card.icon}
                      </Box>
                      <Typography variant="h4" component="p" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                        {card.value}
                      </Typography>
                    </Stack>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {card.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {card.detail}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
