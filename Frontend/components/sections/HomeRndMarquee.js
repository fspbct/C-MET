import React, { useState } from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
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
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import SectionTitle from '@/components/common/SectionTitle';
import MarqueeTrack from '@/components/common/MarqueeTrack';
import ProgressiveImage from '@/components/common/ProgressiveImage';

/**
 * HomeRndMarquee
 * Continuous marquee showcase for C-MET's R&D Thrust Areas with blurred image loading placeholders.
 */
export default function HomeRndMarquee({ rndAreas = [] }) {
  const { t } = useTranslation('common');
  const [paused, setPaused] = useState(false);

  if (!rndAreas || rndAreas.length === 0) return null;

  return (
    <Box className="cmet-tech-surface" sx={{ py: { xs: 5, md: 7 } }}>
      <Container maxWidth="xl">
        <SectionTitle
          title={t('home.rndTitle')}
          subtitle={t('home.rndSubtitle')}
          action={
            <Stack direction="row" spacing={1} alignItems="center">
              <IconButton
                size="small"
                aria-label={paused ? 'Play R&D marquee' : 'Pause R&D marquee'}
                onClick={() => setPaused((p) => !p)}
                sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
              >
                {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
              </IconButton>
              <NextLink href="/research" passHref legacyBehavior>
                <Button variant="outlined" color="primary" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>
                  {t('common.viewAll')} {t('nav.research')} »
                </Button>
              </NextLink>
            </Stack>
          }
        />

        <MarqueeTrack
          items={rndAreas}
          paused={paused}
          cardWidth={340}
          secondsPerCard={5}
          renderCard={(area, _idx, { isClone }) => (
            <Card
              sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2.5,
                border: 1,
                borderColor: 'divider',
              }}
            >
              <Box className="media-overlay-image" sx={{ height: 190 }}>
                <ProgressiveImage
                  src={area.imageUrl}
                  alt={isClone ? '' : area.title}
                  height={190}
                />
              </Box>
              <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1, color: 'secondary.main' }}>
                  {area.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                  {area.summary}
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                  {area.associatedCentres?.map((centreId) => (
                    <Chip
                      key={centreId}
                      label={centreId.toUpperCase()}
                      size="small"
                      color="secondary"
                      variant="outlined"
                      sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </CardContent>
              <CardActions sx={{ p: 2, pt: 0 }}>
                <NextLink href={`/research/${area.id}`} passHref legacyBehavior>
                  <Button
                    size="small"
                    variant="text"
                    color="primary"
                    tabIndex={isClone ? -1 : undefined}
                    endIcon={<ArrowForwardIcon />}
                    sx={{ fontWeight: 700 }}
                  >
                    {t('common.readMore')}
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
