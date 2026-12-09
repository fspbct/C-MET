import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import PauseCircleFilledIcon from '@mui/icons-material/PauseCircleFilled';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import VideocamIcon from '@mui/icons-material/Videocam';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import NewspaperIcon from '@mui/icons-material/Newspaper';

import SectionTitle from '@/components/common/SectionTitle';
import SocialLinksRow from '@/components/common/SocialLinksRow';
import MarqueeTrack from '@/components/common/MarqueeTrack';
import ProgressiveImage from '@/components/common/ProgressiveImage';

const CMET_SAMPLE_VIDEOS = [
  {
    id: 'vid-ltcc',
    title: 'Indigenous LTCC Multilayer Cleanroom & Packaging Line',
    category: 'C-MET Pune Lab Tour',
    duration: '03:45',
    publishedDate: '2026-02-18',
    posterUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/mems4.jpg?itok=97rgY-Kj',
    frames: [
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/mems4.jpg?itok=97rgY-Kj',
        caption: 'Precision tape casting & micro-via punching for RF and aerospace substrates at C-MET Pune.',
      },
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
        caption: 'Cleanroom screen printing and 850°C co-firing process at C-MET Headquarters.',
      },
    ],
    summary: 'Inside C-MET Pune cleanroom prototyping low-temperature co-fired ceramic substrates and MEMS sensors.',
    youtubeUrl: 'https://www.youtube.com/@CMETPUNEOUTREACH',
  },
  {
    id: 'vid-ewaste',
    title: 'CoE E-Waste Recycling: Gold, Palladium & Lithium Recovery',
    category: 'C-MET Hyderabad',
    duration: '04:20',
    publishedDate: '2026-01-28',
    posterUrl: 'https://cmet.gov.in/sites/default/files/2024-03/ewaste-building.jpg',
    frames: [
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/ewaste-building.jpg',
        caption: 'Centre of Excellence in E-Waste Management extracting strategic metals sustainably in Hyderabad.',
      },
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/RFPs-1.jpg?itok=U2X5aBqU',
        caption: 'Indigenous hydrometallurgical recovery ready for Indian industry technology transfer.',
      },
    ],
    summary: 'Walkthrough of C-MET Hyderabad CoE pilot plant converting waste PCBs and Li-ion cells into battery-grade salts.',
    youtubeUrl: 'https://www.youtube.com/@meityindia',
  },
  {
    id: 'vid-tecverse',
    title: 'C-MET at Tec-Verse: Connect, Collaborate & Innovate',
    category: 'Tec-Verse Media',
    duration: '04:50',
    publishedDate: '2026-11-26',
    posterUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/tec-verse.jpg?itok=Jf9YW5sq',
    frames: [
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/tec-verse.jpg?itok=Jf9YW5sq',
        caption: 'C-MET, C-DAC & SAMEER joint national showcase under MeitY at Tec-Verse.',
      },
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/thrissur.jpg',
        caption: 'Translating laboratory electronic materials into commercial products for startups and industry.',
      },
    ],
    summary: 'Joint MeitY R&D showcase featuring C-MET electronic materials, dielectric ceramics, and industry MoUs.',
    youtubeUrl: 'https://www.youtube.com/@CDACOfficial',
  },
  {
    id: 'vid-swachhata',
    title: 'Swachhata Pakhwada & Green Campus Highlights 2026',
    category: 'C-MET Outreach',
    duration: '02:55',
    publishedDate: '2026-02-15',
    posterUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/swachhataFeb-2026.jpg?itok=D_omas-8',
    frames: [
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/swachhataFeb-2026.jpg?itok=D_omas-8',
        caption: 'Scientists and research fellows observing green campus and zero-waste laboratory pledges.',
      },
      {
        imageUrl: 'https://cmet.gov.in/sites/default/files/styles/hero_slider_banner/public/HGT%20Website%20Banner1.jpg?itok=xjij4kY7',
        caption: 'Nation-wide outreach activities spanning Pune, Hyderabad, and Thrissur.',
      },
    ],
    summary: 'Community outreach, green laboratory practices, and national observance highlights across C-MET centres.',
    youtubeUrl: 'https://www.youtube.com/@CMETPUNEOUTREACH',
  },
];

const MEDIA_PRESS_ITEMS = [
  {
    source: 'PIB / MeitY Release',
    title: 'C-MET scales indigenous E-Waste PCB & Battery precious metal recovery technologies for Indian recyclers',
    date: 'Feb 2026',
    href: 'https://www.meity.gov.in/',
  },
  {
    source: 'Tec-Verse Showcase',
    title: 'Three MeitY Institutions (C-DAC, SAMEER & C-MET) present indigenous deep-tech R&D ecosystem',
    date: 'Nov 2026',
    href: 'https://www.cdac.in/',
  },
  {
    source: 'NABL Quality Update',
    title: 'C-MET RoHS Compliance Testing Laboratory expands analytical capacity for electronics manufacturers',
    date: 'Jan 2026',
    href: '/services/rohs',
  },
];

/**
 * HomeMediaVideos
 * Tec-Verse-style continuous marquee Media Coverage & C-MET Sample Videos showcase
 * with blurred progressive placeholders, overlay reveal cards, and interactive video player modal.
 */
export default function HomeMediaVideos() {
  const [paused, setPaused] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [isPlayingFilm, setIsPlayingFilm] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!activeVideo || !isPlayingFilm) return undefined;
    const tick = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 220);
    return () => clearInterval(tick);
  }, [activeVideo, isPlayingFilm]);

  const openPlayer = (vid) => {
    setActiveVideo(vid);
    setProgress(0);
    setIsPlayingFilm(true);
  };

  const activeFrames = activeVideo?.frames || [];
  const currentFrameIdx = activeFrames.length > 1 && progress >= 50 ? 1 : 0;
  const currentFrame = activeFrames[currentFrameIdx] || {
    imageUrl: activeVideo?.posterUrl,
    caption: activeVideo?.summary,
  };

  return (
    <Box
      component="section"
      aria-label="Media Coverage and C-MET Video Showcase"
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
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Chip
            icon={<VideocamIcon fontSize="small" />}
            label="Media Coverage & C-MET Video Highlights"
            color="secondary"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 700 }}
          />
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              Follow Official Channels:
            </Typography>
            <SocialLinksRow size="small" />
          </Stack>
        </Stack>

        <SectionTitle
          title="Media Coverage & C-MET Videos"
          subtitle="Institutional outreach films, laboratory facility walkthroughs, and national press highlights"
          action={
            <Stack direction="row" spacing={1.5} alignItems="center">
              <IconButton
                size="small"
                aria-label={paused ? 'Play video marquee' : 'Pause video marquee'}
                onClick={() => setPaused((p) => !p)}
                sx={{ bgcolor: 'background.subtle', border: 1, borderColor: 'divider' }}
              >
                {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
              </IconButton>
              <Button
                component="a"
                href="https://www.youtube.com/@CMETPUNEOUTREACH"
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                color="error"
                size="small"
                endIcon={<OpenInNewIcon />}
                sx={{ fontWeight: 700 }}
              >
                YouTube Channel
              </Button>
            </Stack>
          }
        />

        {/* Marquee Video Overlay Cards */}
        <Box sx={{ mb: 4 }}>
          <MarqueeTrack
            items={CMET_SAMPLE_VIDEOS}
            paused={paused || Boolean(activeVideo)}
            cardWidth={340}
            secondsPerCard={5}
            renderCard={(vid, _idx, { isClone }) => (
              <Card
                onClick={() => openPlayer(vid)}
                aria-label={`Watch ${vid.title}`}
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: 'divider',
                  boxShadow: 2,
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box className="media-overlay-image">
                  <ProgressiveImage
                    src={vid.posterUrl}
                    alt={isClone ? '' : vid.title}
                    height={210}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'rgba(13, 43, 69, 0.25)',
                      zIndex: 2,
                    }}
                  >
                    <PlayCircleFilledWhiteIcon
                      sx={{
                        fontSize: 58,
                        color: '#ffffff',
                        filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.45))',
                      }}
                    />
                  </Box>
                  <Chip
                    label={vid.category}
                    size="small"
                    color="primary"
                    sx={{ position: 'absolute', top: 10, left: 10, fontWeight: 700, zIndex: 3 }}
                  />
                  <Chip
                    label={vid.duration}
                    size="small"
                    sx={{
                      position: 'absolute',
                      bottom: 10,
                      right: 10,
                      bgcolor: 'rgba(0,0,0,0.78)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontFamily: 'monospace',
                      zIndex: 3,
                    }}
                  />
                </Box>

                <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: 'secondary.main', mb: 0.75 }}>
                    {vid.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {vid.summary}
                  </Typography>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Published: {vid.publishedDate}
                    </Typography>
                    <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                      Play Sample Film ▶
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            )}
          />
        </Box>

        {/* Press & Media Mentions Row */}
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2.5, bgcolor: 'background.subtle' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <NewspaperIcon color="primary" fontSize="small" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'secondary.main' }}>
              In the News &amp; Institutional Press Highlights
            </Typography>
          </Stack>
          <Grid container spacing={2}>
            {MEDIA_PRESS_ITEMS.map((press) => (
              <Grid item xs={12} md={4} key={press.title}>
                <Paper
                  component="a"
                  href={press.href}
                  target={press.href.startsWith('http') ? '_blank' : '_self'}
                  rel={press.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  elevation={0}
                  variant="outlined"
                  className="cmet-interactive-card"
                  sx={{
                    p: 2,
                    height: '100%',
                    borderRadius: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textDecoration: 'none',
                    bgcolor: 'background.paper',
                    '&:hover': { borderColor: 'primary.main', boxShadow: 2 },
                  }}
                >
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                      <Chip label={press.source} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                      <Typography variant="caption" color="text.secondary">
                        {press.date}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {press.title}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>

      {/* Interactive C-MET Sample Video Player Modal */}
      <Dialog open={Boolean(activeVideo)} onClose={() => setActiveVideo(null)} maxWidth="md" fullWidth>
        {activeVideo && (
          <DialogContent sx={{ p: 0, bgcolor: '#0a0f18', color: '#ffffff' }}>
            <Box sx={{ position: 'relative' }}>
              <IconButton
                aria-label="close video player"
                onClick={() => setActiveVideo(null)}
                sx={{
                  position: 'absolute',
                  right: 10,
                  top: 10,
                  bgcolor: 'rgba(0,0,0,0.65)',
                  color: '#ffffff',
                  zIndex: 2,
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.9)' },
                }}
              >
                <CloseIcon />
              </IconButton>

              <Box
                key={`${activeVideo.id}-${currentFrameIdx}`}
                className="cmet-slide-reveal"
                sx={{
                  position: 'relative',
                  height: { xs: 240, sm: 380 },
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#05080f',
                }}
              >
                <Box
                  component="img"
                  src={currentFrame.imageUrl}
                  alt={activeVideo.title}
                  sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    bottom: 14,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: 'rgba(13, 43, 69, 0.85)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 600 }}>
                    {currentFrame.caption}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ p: 2.5, bgcolor: '#0d2b45' }}>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  color="warning"
                  sx={{ height: 6, borderRadius: 3, mb: 1.5 }}
                />
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1.5}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <IconButton
                      onClick={() => setIsPlayingFilm((p) => !p)}
                      aria-label={isPlayingFilm ? 'Pause film' : 'Play film'}
                      sx={{ color: '#ffffff' }}
                    >
                      {isPlayingFilm ? (
                        <PauseCircleFilledIcon fontSize="large" />
                      ) : (
                        <PlayCircleFilledWhiteIcon fontSize="large" />
                      )}
                    </IconButton>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#ffffff' }}>
                        {activeVideo.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                        {activeVideo.category} · Duration {activeVideo.duration} · Storyboard Chapter{' '}
                        {currentFrameIdx + 1} of {activeFrames.length || 1}
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    component="a"
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    color="error"
                    size="small"
                    endIcon={<OpenInNewIcon />}
                    sx={{ fontWeight: 700 }}
                  >
                    Watch on Official YouTube
                  </Button>
                </Stack>
              </Box>
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  );
}
