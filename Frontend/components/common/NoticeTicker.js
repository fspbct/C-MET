import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import CampaignIcon from '@mui/icons-material/Campaign';

/**
 * GIGW-Compliant Notice Ticker with Accessible Pause/Play Controls
 * @param {{ notices: Array<import('@/lib/api/types').Announcement> }} props
 */
export default function NoticeTicker({ notices = [] }) {
  const { t } = useTranslation('common');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Auto-cycle announcements every 5 seconds when playing
  useEffect(() => {
    if (!isPlaying || !notices || notices.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % notices.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPlaying, notices]);

  if (!notices || notices.length === 0) return null;

  const currentNotice = notices[currentIndex] || notices[0];

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        py: 0.75,
        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
      }}
    >
      <Container maxWidth="xl">
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ overflow: 'hidden' }}>
          {/* Ticker Badge / Icon */}
          <Chip
            icon={
              <CampaignIcon sx={{ fontSize: '1.1rem !important', color: 'inherit !important' }} />
            }
            label={t('ticker.title')}
            color="primary"
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              flexShrink: 0,
            }}
          />

          {/* Active Notice Headline */}
          <Box
            sx={{
              flex: 1,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {currentNotice.isNew && (
              <Chip
                label={t('common.newBadge')}
                color="error"
                size="small"
                sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, flexShrink: 0 }}
              />
            )}

            {currentNotice.isUrgent && (
              <Chip
                label={t('common.urgentBadge')}
                color="warning"
                size="small"
                sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, flexShrink: 0 }}
              />
            )}

            <NextLink href={currentNotice.linkUrl || '/tenders'} passHref legacyBehavior>
              <Link
                sx={{
                  color: 'text.primary',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    color: 'primary.main',
                    textDecoration: 'underline',
                  },
                }}
              >
                {currentNotice.title}
              </Link>
            </NextLink>
          </Box>

          {/* Controls: Play/Pause and View All */}
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
            <IconButton
              size="small"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? t('ticker.pause') : t('ticker.play')}
              sx={{ color: 'text.secondary' }}
            >
              {isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
            </IconButton>

            <NextLink href="/tenders" passHref legacyBehavior>
              <Button
                size="small"
                variant="text"
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'primary.main',
                  display: { xs: 'none', sm: 'inline-flex' },
                  whiteSpace: 'nowrap',
                }}
              >
                {t('ticker.viewAll')} »
              </Button>
            </NextLink>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
