import React, { useState, useMemo } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CollectionsIcon from '@mui/icons-material/Collections';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import SectionTitle from '@/components/common/SectionTitle';
import MarqueeTrack from '@/components/common/MarqueeTrack';
import ProgressiveImage from '@/components/common/ProgressiveImage';

/**
 * HomeGalleryCarousel
 * Continuous marquee photo showcase for Homepage with blurred progressive images,
 * event filter pills, hover/button pause, and Lightbox preview dialog.
 */
export default function HomeGalleryCarousel({ photos = [] }) {
  const [selectedEvent, setSelectedEvent] = useState('ALL');
  const [paused, setPaused] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const events = useMemo(() => {
    const uniq = new Set(photos.map((p) => p.event).filter(Boolean));
    return ['ALL', ...Array.from(uniq).slice(0, 6)];
  }, [photos]);

  const filtered = useMemo(() => {
    if (selectedEvent === 'ALL') return photos;
    return photos.filter((p) => p.event === selectedEvent);
  }, [photos, selectedEvent]);

  if (!photos || photos.length === 0) return null;

  return (
    <Box
      component="section"
      aria-label="C-MET Photo Gallery Showcase"
      className="cmet-section-glow"
      sx={{
        py: { xs: 5, md: 7 },
        bgcolor: 'background.paper',
        borderTop: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Chip
          icon={<CollectionsIcon fontSize="small" />}
          label="Moments & Media Gallery"
          color="primary"
          variant="outlined"
          size="small"
          sx={{ fontWeight: 700, mb: 1.5 }}
        />
        <SectionTitle
          title="Photo Gallery & Campus Highlights"
          subtitle="Visual showcase of R&D milestones, cleanrooms, workshops, and events across C-MET Centres"
          action={
            <NextLink href="/gallery" passHref legacyBehavior>
              <Button
                variant="contained"
                color="primary"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 700 }}
              >
                Explore Full Photo Gallery
              </Button>
            </NextLink>
          }
        />

        {/* Event Filter Pills & Marquee Playback Control */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
            <CollectionsIcon color="primary" fontSize="small" />
            {events.map((ev) => (
              <Chip
                key={ev}
                label={ev === 'ALL' ? 'All Highlights' : ev}
                size="small"
                clickable
                color={selectedEvent === ev ? 'primary' : 'default'}
                variant={selectedEvent === ev ? 'filled' : 'outlined'}
                onClick={() => setSelectedEvent(ev)}
                sx={{ fontWeight: 700 }}
              />
            ))}
          </Stack>

          {filtered.length > 1 && (
            <IconButton
              size="small"
              aria-label={paused ? 'Play gallery marquee' : 'Pause gallery marquee'}
              onClick={() => setPaused((p) => !p)}
              sx={{ bgcolor: 'background.subtle', border: 1, borderColor: 'divider' }}
            >
              {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
            </IconButton>
          )}
        </Stack>

        <MarqueeTrack
          items={filtered}
          paused={paused || Boolean(lightboxPhoto)}
          cardWidth={330}
          secondsPerCard={5}
          renderCard={(item, _idx, { isClone }) => {
            const title =
              item.titleText || (typeof item.title === 'object' ? item.title.en : item.title);
            const caption =
              item.captionText || (typeof item.caption === 'object' ? item.caption.en : item.caption);

            return (
              <Card
                onClick={() => setLightboxPhoto(item)}
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: item.isNew ? 'warning.main' : 'divider',
                  boxShadow: 2,
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box className="media-overlay-image" sx={{ height: 220 }}>
                  <ProgressiveImage
                    src={item.imageUrl}
                    alt={isClone ? '' : title}
                    height={220}
                  />
                  {item.isNew && (
                    <Chip
                      label="NEW"
                      size="small"
                      color="error"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        fontWeight: 800,
                        height: 22,
                        boxShadow: 2,
                        zIndex: 2,
                      }}
                    />
                  )}
                  {item.centre && (
                    <Chip
                      label={item.centre}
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

                <CardContent sx={{ flexGrow: 1, p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {item.event && (
                    <Chip
                      label={item.event}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ alignSelf: 'flex-start', fontWeight: 700 }}
                    />
                  )}
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                    {title}
                  </Typography>
                  {caption && (
                    <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                      {caption}
                    </Typography>
                  )}
                  {(item.eventDate || item.uploadedByName || item.uploadedBy) && (
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      flexWrap="wrap"
                      useFlexGap
                      sx={{ pt: 1, mt: 'auto', borderTop: 1, borderColor: 'divider' }}
                    >
                      {item.eventDate && (
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <EventIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                            {item.eventDate}
                          </Typography>
                        </Stack>
                      )}
                      {(item.uploadedByName || item.uploadedBy) && (
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <PersonIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {item.uploadedByName || item.uploadedBy}
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            );
          }}
        />
      </Container>

      {/* Lightbox Modal Preview */}
      <Dialog
        open={Boolean(lightboxPhoto)}
        onClose={() => setLightboxPhoto(null)}
        maxWidth="md"
        fullWidth
      >
        {lightboxPhoto && (
          <DialogContent sx={{ position: 'relative', p: 0 }}>
            <IconButton
              aria-label="close photo preview"
              onClick={() => setLightboxPhoto(null)}
              sx={{
                position: 'absolute',
                right: 10,
                top: 10,
                bgcolor: 'rgba(0,0,0,0.65)',
                color: '#ffffff',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                zIndex: 2,
              }}
            >
              <CloseIcon />
            </IconButton>
            <Box
              component="img"
              src={lightboxPhoto.imageUrl}
              alt={
                lightboxPhoto.titleText ||
                (typeof lightboxPhoto.title === 'object' ? lightboxPhoto.title.en : lightboxPhoto.title)
              }
              sx={{
                width: '100%',
                maxHeight: '72vh',
                objectFit: 'contain',
                bgcolor: '#0a0f18',
                display: 'block',
              }}
            />
            <Box sx={{ p: 3 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                {lightboxPhoto.event && <Chip label={lightboxPhoto.event} color="primary" size="small" />}
                {lightboxPhoto.centre && (
                  <Chip icon={<LocationOnIcon />} label={lightboxPhoto.centre} size="small" variant="outlined" />
                )}
                {lightboxPhoto.eventDate && (
                  <Chip icon={<EventIcon />} label={lightboxPhoto.eventDate} size="small" variant="outlined" />
                )}
              </Stack>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                {lightboxPhoto.titleText ||
                  (typeof lightboxPhoto.title === 'object' ? lightboxPhoto.title.en : lightboxPhoto.title)}
              </Typography>
              {(lightboxPhoto.captionText ||
                (typeof lightboxPhoto.caption === 'object'
                  ? lightboxPhoto.caption.en
                  : lightboxPhoto.caption)) && (
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  {lightboxPhoto.captionText ||
                    (typeof lightboxPhoto.caption === 'object'
                      ? lightboxPhoto.caption.en
                      : lightboxPhoto.caption)}
                </Typography>
              )}
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  );
}
