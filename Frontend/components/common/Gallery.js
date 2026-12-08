import React, { useState, useCallback, useEffect } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EventIcon from '@mui/icons-material/Event';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';

/**
 * Accessible Photo Gallery with Interactive Card Grid & Prev/Next Modal Lightbox
 */
export default function Gallery({ items = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const selectedPhoto = selectedIndex >= 0 && selectedIndex < items.length ? items[selectedIndex] : null;

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setSelectedIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (!selectedPhoto) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhoto, handleNext, handlePrev]);

  return (
    <>
      <Grid container spacing={3}>
        {items.map((item, idx) => {
          const title = item.titleText || (typeof item.title === 'object' ? item.title.en : item.title);
          const caption =
            item.captionText || (typeof item.caption === 'object' ? item.caption.en : item.caption);
          return (
            <Grid item xs={12} sm={6} md={4} key={item.id || item.imageUrl || idx}>
              <Card
                onClick={() => setSelectedIndex(idx)}
                className="cmet-interactive-card cmet-fade-in-up"
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: item.isNew ? 'warning.main' : 'divider',
                  '&:hover': {
                    boxShadow: 6,
                  },
                }}
              >
                <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'background.subtle' }}>
                  <CardMedia
                    component="img"
                    height="220"
                    image={item.imageUrl}
                    alt={title}
                    loading="lazy"
                    sx={{ objectFit: 'cover' }}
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
                        bgcolor: 'rgba(13, 43, 69, 0.85)',
                        color: '#ffffff',
                        fontWeight: 700,
                      }}
                    />
                  )}
                </Box>

                <CardContent sx={{ flexGrow: 1, p: 2.25, display: 'flex', flexDirection: 'column', gap: 1 }}>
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
                      sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}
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
            </Grid>
          );
        })}
      </Grid>

      {/* Lightbox Dialog with Prev/Next Navigation */}
      <Dialog
        open={Boolean(selectedPhoto)}
        onClose={() => setSelectedIndex(-1)}
        maxWidth="md"
        fullWidth
      >
        {selectedPhoto && (
          <DialogContent sx={{ position: 'relative', p: 0, bgcolor: 'background.paper' }}>
            <IconButton
              aria-label="close lightbox"
              onClick={() => setSelectedIndex(-1)}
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

            <Box sx={{ position: 'relative', bgcolor: '#0a0f18' }}>
              {items.length > 1 && (
                <IconButton
                  aria-label="Previous photo"
                  onClick={handlePrev}
                  sx={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(0,0,0,0.55)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                    zIndex: 2,
                  }}
                >
                  <ChevronLeftIcon />
                </IconButton>
              )}

              <Box
                component="img"
                src={selectedPhoto.imageUrl}
                alt={
                  selectedPhoto.titleText ||
                  (typeof selectedPhoto.title === 'object' ? selectedPhoto.title.en : selectedPhoto.title)
                }
                sx={{
                  width: '100%',
                  maxHeight: '72vh',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />

              {items.length > 1 && (
                <IconButton
                  aria-label="Next photo"
                  onClick={handleNext}
                  sx={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(0,0,0,0.55)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                    zIndex: 2,
                  }}
                >
                  <ChevronRightIcon />
                </IconButton>
              )}
            </Box>

            <Box sx={{ p: 3 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                {selectedPhoto.event && <Chip label={selectedPhoto.event} color="primary" size="small" />}
                {selectedPhoto.centre && (
                  <Chip
                    icon={<LocationOnIcon />}
                    label={selectedPhoto.centre}
                    variant="outlined"
                    size="small"
                  />
                )}
                {selectedPhoto.eventDate && (
                  <Chip
                    icon={<EventIcon />}
                    label={selectedPhoto.eventDate}
                    variant="outlined"
                    size="small"
                  />
                )}
                {(selectedPhoto.uploadedByName || selectedPhoto.uploadedBy) && (
                  <Chip
                    icon={<PersonIcon />}
                    label={`Uploaded by: ${selectedPhoto.uploadedByName || selectedPhoto.uploadedBy}`}
                    variant="outlined"
                    size="small"
                  />
                )}
              </Stack>

              <Typography variant="h5" component="h4" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                {selectedPhoto.titleText ||
                  (typeof selectedPhoto.title === 'object' ? selectedPhoto.title.en : selectedPhoto.title)}
              </Typography>
              {(selectedPhoto.captionText ||
                (typeof selectedPhoto.caption === 'object'
                  ? selectedPhoto.caption.en
                  : selectedPhoto.caption)) && (
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  {selectedPhoto.captionText ||
                    (typeof selectedPhoto.caption === 'object'
                      ? selectedPhoto.caption.en
                      : selectedPhoto.caption)}
                </Typography>
              )}
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
