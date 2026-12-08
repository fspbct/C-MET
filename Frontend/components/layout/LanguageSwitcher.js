import React from 'react';
import { useRouter } from 'next/router';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';

/**
 * Accessible Language Switcher (English / हिन्दी)
 * Integrates directly with Next.js Pages Router locale routing
 */
export default function LanguageSwitcher({ sx = {} }) {
  const router = useRouter();
  const { pathname, asPath, query, locale } = router;

  const changeLanguage = (newLocale) => {
    if (newLocale === locale) return;
    try {
      // Set NEXT_LOCALE cookie with 1-year expiry
      document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}
    router.push({ pathname, query }, asPath, { locale: newLocale, scroll: false });
  };

  return (
    <ButtonGroup
      variant="outlined"
      size="small"
      aria-label="Language selection"
      sx={{
        '& .MuiButton-root': {
          px: 1.25,
          py: 0.25,
          fontSize: '0.75rem',
          fontWeight: 600,
          color: 'inherit',
          borderColor: 'rgba(255, 255, 255, 0.3)',
          '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.7)',
            bgcolor: 'rgba(255, 255, 255, 0.08)',
          },
        },
        ...sx,
      }}
    >
      <Button
        onClick={() => changeLanguage('en')}
        variant={locale === 'en' ? 'contained' : 'outlined'}
        sx={
          locale === 'en'
            ? {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderColor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' },
              }
            : {}
        }
      >
        English
      </Button>
      <Button
        onClick={() => changeLanguage('hi')}
        variant={locale === 'hi' ? 'contained' : 'outlined'}
        sx={
          locale === 'hi'
            ? {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderColor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' },
              }
            : {}
        }
      >
        हिन्दी
      </Button>
    </ButtonGroup>
  );
}
