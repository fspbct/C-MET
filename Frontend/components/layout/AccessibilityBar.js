import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LoginIcon from '@mui/icons-material/Login';
import LanguageSwitcher from './LanguageSwitcher';
import AccessibilityToolsMenu from './AccessibilityToolsMenu';

/**
 * GIGW-Compliant Top Accessibility Toolbar
 */
export default function AccessibilityBar() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
      return undefined;
    }

    const loadSession = () => {
      if (cancelled) return;
      window
        .fetch('/api/auth/me', { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : { authenticated: false, user: null }))
        .then((data) => {
          if (!cancelled) {
            setAuthUser(data?.authenticated ? data.user : null);
          }
        })
        .catch(() => {
          if (!cancelled) setAuthUser(null);
        });
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(loadSession, { timeout: 1200 });
      return () => {
        cancelled = true;
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        }
      };
    }

    const timerId = window.setTimeout(loadSession, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [router.asPath]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
      setAuthUser(null);
      router.push('/admin/login');
    }
  };

  return (
    <Box
      component="section"
      aria-label="Accessibility options"
      sx={{
        bgcolor: 'secondary.dark',
        color: 'secondary.contrastText',
        py: 0.5,
        borderBottom: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        fontSize: '0.75rem',
      }}
    >
      <Container maxWidth="xl">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
        >
          {/* Left: Skip to content & National Portal */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              component="a"
              href="#main-content"
              sx={{
                color: 'warning.light',
                fontWeight: 700,
                fontSize: '0.75rem',
                textDecoration: 'underline',
                whiteSpace: 'nowrap',
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'warning.light',
                  outlineOffset: 2,
                },
              }}
            >
              {t('accessibility.skipToContent')}
            </Box>
            <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.9, display: { xs: 'none', sm: 'inline' } }}>
              {t('site.govtOfIndia')} | {t('site.subtitle')}
            </Typography>
          </Stack>

          {/* Right: Unified Accessibility Tools, Sitemap, Auth Status & Language */}
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            flexWrap="wrap"
            justifyContent="center"
          >
            {/* Unified Accessibility Tools Dropdown */}
            <AccessibilityToolsMenu />

            {/* Sitemap Link */}
            <NextLink href="/sitemap" passHref legacyBehavior>
              <Button
                size="small"
                sx={{
                  color: 'inherit',
                  fontSize: '0.75rem',
                  p: 0.5,
                  minWidth: 'auto',
                  opacity: 0.85,
                  '&:hover': { opacity: 1 },
                }}
              >
                {t('accessibility.sitemap')}
              </Button>
            </NextLink>

            {/* Auth-aware Login / Dashboard & Logout */}
            {authUser ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <NextLink href="/admin" passHref legacyBehavior>
                  <Button
                    size="small"
                    startIcon={<DashboardIcon sx={{ fontSize: '0.9rem !important' }} />}
                    sx={{
                      color: 'warning.light',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      p: 0.5,
                      minWidth: 'auto',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {t('nav.dashboard')}
                  </Button>
                </NextLink>
                <Button
                  size="small"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon sx={{ fontSize: '0.9rem !important' }} />}
                  sx={{
                    color: 'inherit',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    p: 0.5,
                    minWidth: 'auto',
                    opacity: 0.95,
                    '&:hover': { opacity: 1, textDecoration: 'underline' },
                  }}
                >
                  {t('nav.logout')}
                </Button>
              </Stack>
            ) : (
              <NextLink href="/admin/login" passHref legacyBehavior>
                <Button
                  size="small"
                  startIcon={<LoginIcon sx={{ fontSize: '0.9rem !important' }} />}
                  sx={{
                    color: 'warning.light',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    p: 0.5,
                    minWidth: 'auto',
                    opacity: 0.95,
                    '&:hover': { opacity: 1, textDecoration: 'underline' },
                  }}
                >
                  {t('nav.adminPortal')}
                </Button>
              </NextLink>
            )}

            {/* Language Switcher */}
            <LanguageSwitcher />
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
