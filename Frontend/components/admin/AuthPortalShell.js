import React from 'react';
import NextLink from 'next/link';
import Image from 'next/image';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import { useTheme } from '@mui/material/styles';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SecurityIcon from '@mui/icons-material/Security';
import ScienceIcon from '@mui/icons-material/Science';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const PORTAL_FEATURES = [
  {
    icon: <ScienceIcon fontSize="small" />,
    title: 'Single-Window Portal Content',
    desc: 'Publish tenders, careers, R&D projects, patents, and campus photo galleries.',
  },
  {
    icon: <VerifiedUserIcon fontSize="small" />,
    title: 'Role-Based Access Governance',
    desc: 'Dedicated permissions for Admin authors, Reviewers, and Super Admins.',
  },
  {
    icon: <SecurityIcon fontSize="small" />,
    title: 'Session & Bot Protection',
    desc: 'Math CAPTCHA verification, input sanitization, and multi-session control.',
  },
];

/**
 * AuthPortalShell
 * Vikaspedia-inspired institutional government portal authentication layout,
 * preserving C-MET's official theme palette, logos, and helpdesk footer.
 */
export default function AuthPortalShell({
  heading,
  subheading,
  panelTitle,
  panelDescription,
  panelBadge,
  children,
}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 4, md: 7 },
        px: { xs: 1, sm: 2 },
        minHeight: 'calc(100vh - 210px)',
        display: 'flex',
        alignItems: 'center',
        background: `radial-gradient(circle at 12% 18%, rgba(27, 94, 32, 0.08) 0%, transparent 42%),
          radial-gradient(circle at 88% 82%, rgba(13, 43, 69, 0.09) 0%, transparent 46%),
          ${theme.palette.background.subtle}`,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={6}
          className="cmet-fade-in-up"
          sx={{
            borderRadius: 3.5,
            overflow: 'hidden',
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: '0 20px 50px rgba(13, 43, 69, 0.12)',
          }}
        >
          {/* Top Institutional Portal Strip */}
          <Box
            sx={{
              px: { xs: 2.5, sm: 4 },
              py: 1.5,
              bgcolor: 'background.subtle',
              borderBottom: 1,
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <AccountBalanceIcon color="primary" fontSize="small" />
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                Ministry of Electronics &amp; Information Technology (MeitY), Government of India
              </Typography>
            </Stack>
            <Link
              component={NextLink}
              href="/"
              underline="hover"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'primary.main',
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 15 }} />
              Back to C-MET Home
            </Link>
          </Box>

          <Grid container>
            {/* Left Institutional Identity & Portal Highlights Panel */}
            <Grid
              item
              xs={12}
              md={5}
              sx={{
                background: `linear-gradient(155deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.secondary.main} 58%, ${theme.palette.primary.dark} 100%)`,
                color: theme.palette.common.white,
                p: { xs: 3, sm: 4.5 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 3,
              }}
            >
              <Stack spacing={3}>
                {/* C-MET Emblem & Title */}
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 68,
                      height: 68,
                      bgcolor: '#ffffff',
                      borderRadius: 2.5,
                      p: 0.85,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                    }}
                  >
                    <Image
                      src="https://cmet.gov.in/sites/default/files/cmetlogo-small1_1.png"
                      alt="C-MET Official Logo"
                      width={56}
                      height={56}
                      style={{ objectFit: 'contain' }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                      C-MET India Portal
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', display: 'block', mt: 0.25 }}>
                      Pune (HQ) · Hyderabad · Thrissur
                    </Typography>
                    {panelBadge && (
                      <Chip
                        label={panelBadge}
                        size="small"
                        sx={{
                          mt: 1,
                          height: 22,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          bgcolor: 'rgba(255,255,255,0.18)',
                          color: '#ffffff',
                        }}
                      />
                    )}
                  </Box>
                </Stack>

                <Box>
                  <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 1, color: '#ffffff' }}>
                    {panelTitle}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.68 }}>
                    {panelDescription}
                  </Typography>
                </Box>

                {/* Feature Cards */}
                <Stack spacing={1.5}>
                  {PORTAL_FEATURES.map((feat) => (
                    <Box
                      key={feat.title}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                      }}
                    >
                      <Box
                        sx={{
                          p: 0.75,
                          borderRadius: 1.5,
                          bgcolor: 'rgba(255,255,255,0.16)',
                          color: theme.palette.warning.light,
                          display: 'flex',
                          mt: 0.15,
                        }}
                      >
                        {feat.icon}
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ffffff', lineHeight: 1.3 }}>
                          {feat.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.82)', display: 'block', mt: 0.25 }}>
                          {feat.desc}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Stack>

              {/* Helpdesk / Support Strip */}
              <Box
                sx={{
                  pt: 2,
                  borderTop: '1px solid rgba(255,255,255,0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                }}
              >
                <SupportAgentIcon sx={{ color: theme.palette.warning.light }} fontSize="small" />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                  Portal Helpdesk: <strong>cmetpune@cmet.gov.in</strong> · +91 (020) 25898724
                </Typography>
              </Box>
            </Grid>

            {/* Right Interactive Form Column */}
            <Grid item xs={12} md={7} sx={{ p: { xs: 3, sm: 4.5, md: 5 } }}>
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{ fontWeight: 800, color: 'secondary.main', mb: 0.5 }}
                >
                  {heading}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {subheading}
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              {children}
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}
