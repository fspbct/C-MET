import React from 'react';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedIcon from '@mui/icons-material/Verified';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import RecyclingIcon from '@mui/icons-material/Recycling';
import GavelIcon from '@mui/icons-material/Gavel';
import DescriptionIcon from '@mui/icons-material/Description';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import HandshakeIcon from '@mui/icons-material/Handshake';
import InfoIcon from '@mui/icons-material/Info';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';

import AppLayout from '@/components/layout/AppLayout';
import Seo from '@/components/common/Seo';
import NoticeTicker from '@/components/common/NoticeTicker';
import HeroCarousel from '@/components/common/HeroCarousel';
import HomeQuickDiscoverBar from '@/components/sections/HomeQuickDiscoverBar';
import LazyViewportSection from '@/components/common/LazyViewportSection';
import ProgressiveImage from '@/components/common/ProgressiveImage';
import SectionTitle from '@/components/common/SectionTitle';
import Skeleton from '@mui/material/Skeleton';
import dynamic from 'next/dynamic';

const HomeEcosystemMetrics = dynamic(
  () => import('@/components/sections/HomeEcosystemMetrics'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={260} /> }
);
const HomeTechShowcaseCarousel = dynamic(
  () => import('@/components/sections/HomeTechShowcaseCarousel'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={320} /> }
);
const HomeRndMarquee = dynamic(
  () => import('@/components/sections/HomeRndMarquee'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={300} /> }
);
const HomeGalleryCarousel = dynamic(
  () => import('@/components/sections/HomeGalleryCarousel'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={320} /> }
);
const HomeMediaVideos = dynamic(
  () => import('@/components/sections/HomeMediaVideos'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={320} /> }
);
const HomePartnersStrip = dynamic(
  () => import('@/components/sections/HomePartnersStrip'),
  { ssr: false, loading: () => <Skeleton variant="rounded" height={220} /> }
);
const DataTable = dynamic(() => import('@/components/common/DataTable'), {
  loading: () => <Skeleton variant="rounded" height={240} />,
});
import {
  getAnnouncements,
  getCentres,
  getResearchAreas,
  getDirectorMessage,
  getTenders,
  getHeroSlides,
  getProducts,
} from '@/lib/api';
import { queryGalleryItems } from '@/lib/cms/gallery';

export default function HomePage({
  announcements = [],
  heroSlides = [],
  centres = [],
  rndAreas = [],
  directorMessage = {},
  tenders = [],
  products = [],
  galleryPhotos = [],
}) {
  const { t } = useTranslation('common');

  // Columns for the home page tenders quick view
  const tenderColumns = [
    { id: 'tenderNo', label: t('common.refNo'), sortable: true },
    { id: 'description', label: t('common.description') },
    { id: 'centre', label: t('common.centre') },
    { id: 'closingDate', label: t('common.lastDate'), sortable: true },
    {
      id: 'action',
      label: t('common.action'),
      sortable: false,
      render: (row) => (
        <NextLink href={`/tenders#${row.id}`} passHref legacyBehavior>
          <Button size="small" variant="outlined" color="primary">
            {t('common.download')}
          </Button>
        </NextLink>
      ),
    },
  ];

  // 8 Statutory Quick Links
  const statutoryLinks = [
    {
      title: t('home.byelaws'),
      icon: <GavelIcon />,
      href: 'https://cmet.gov.in/sites/default/files/RTI/Byelaws.pdf',
      external: true,
    },
    {
      title: t('home.delegationPowers'),
      icon: <DescriptionIcon />,
      href: 'https://cmet.gov.in/sites/default/files/RTI/DELEGATION%20OF%20POWERS.pdf',
      external: true,
    },
    {
      title: t('home.recognition'),
      icon: <MilitaryTechIcon />,
      href: '/about/general-information',
      external: false,
    },
    {
      title: t('home.opportunities'),
      icon: <WorkOutlineIcon />,
      href: '/careers',
      external: false,
    },
    {
      title: t('home.annualReports'),
      icon: <MenuBookIcon />,
      href: '/annual-reports',
      external: false,
    },
    {
      title: t('home.mous'),
      icon: <HandshakeIcon />,
      href: '/research/collaborations',
      external: false,
    },
    {
      title: t('home.rti'),
      icon: <InfoIcon />,
      href: '/rti',
      external: false,
    },
    {
      title: t('home.grievance'),
      icon: <ReportProblemIcon />,
      href: '/about/public-grievances',
      external: false,
    },
  ];

  return (
    <AppLayout>
      <Seo
        title="Home"
        description="Official Portal of Centre for Materials for Electronics Technology (C-MET), Ministry of Electronics and Information Technology (MeitY), Government of India"
      />

      {/* 1. Announcements / Notices Marquee Ticker */}
      <NoticeTicker notices={announcements} />

      {/* 2. 14-Slide Accessible Hero Carousel */}
      <HeroCarousel slides={heroSlides} />

      {/* 2B. Vikaspedia-style Single-Window Search & Domain Explorer */}
      <HomeQuickDiscoverBar />

      {/* 2C. Tec-Verse-style Institutional Impact & Ecosystem Counters (Lazy Viewport) */}
      <LazyViewportSection minHeight={360} cards={4}>
        <HomeEcosystemMetrics />
      </LazyViewportSection>

      {/* 3. "Latest Information" 3-Card Quick Action Bar */}
      <Box sx={{ bgcolor: 'background.paper', py: { xs: 3, md: 4 }, borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Typography
            variant="h6"
            component="h2"
            sx={{ fontWeight: 800, mb: 2.5, color: 'secondary.main', textTransform: 'uppercase', letterSpacing: 0.5 }}
          >
            {t('home.latestInfo')}
          </Typography>

          <Grid container spacing={3}>
            {/* Card 1: Jobs */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={2}
                className="cmet-interactive-card"
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 2.5,
                  bgcolor: 'background.subtle',
                  border: 1,
                  borderColor: 'divider',
                  borderTop: '4px solid',
                  borderTopColor: 'warning.main',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        bgcolor: 'warning.light',
                        color: 'secondary.main',
                        display: 'flex',
                      }}
                    >
                      <WorkOutlineIcon />
                    </Box>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 700 }}>
                      {t('home.jobsTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                    {t('home.jobsDesc')}
                  </Typography>
                </Box>
                <NextLink href="/careers" passHref legacyBehavior>
                  <Button variant="contained" color="warning" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 700 }}>
                    {t('common.viewAll')} {t('nav.jobs')}
                  </Button>
                </NextLink>
              </Paper>
            </Grid>

            {/* Card 2: Tenders */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={2}
                className="cmet-interactive-card"
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 2.5,
                  bgcolor: 'background.subtle',
                  border: 1,
                  borderColor: 'divider',
                  borderTop: '4px solid',
                  borderTopColor: 'primary.main',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText',
                        display: 'flex',
                      }}
                    >
                      <AssignmentIcon />
                    </Box>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 700 }}>
                      {t('home.tendersTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                    {t('home.tendersDesc')}
                  </Typography>
                </Box>
                <NextLink href="/tenders" passHref legacyBehavior>
                  <Button variant="contained" color="primary" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 700 }}>
                    {t('common.viewAll')} {t('nav.tenders')}
                  </Button>
                </NextLink>
              </Paper>
            </Grid>

            {/* Card 3: Expression of Interest (EoI) */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={2}
                className="cmet-interactive-card"
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 2.5,
                  bgcolor: 'background.subtle',
                  border: 1,
                  borderColor: 'divider',
                  borderTop: '4px solid',
                  borderTopColor: 'success.main',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        bgcolor: 'success.light',
                        color: 'secondary.main',
                        display: 'flex',
                      }}
                    >
                      <LightbulbIcon />
                    </Box>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 700 }}>
                      {t('home.eoiTitle')}
                    </Typography>
                  </Stack>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                    {t('home.eoiDesc')}
                  </Typography>
                </Box>
                <NextLink href="/technologies" passHref legacyBehavior>
                  <Button variant="contained" color="success" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 700 }}>
                    {t('common.viewAll')} EoI
                  </Button>
                </NextLink>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 4. Message from the Director General */}
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <SectionTitle
            title="Message from the Director General"
            subtitle="Leadership vision and commitment to national electronics self-reliance"
          />

          <Paper
            elevation={1}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 2,
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} sm={4} md={3} sx={{ textAlign: 'center' }}>
                <ProgressiveImage
                  src={directorMessage.photoUrl}
                  alt={directorMessage.name}
                  height={250}
                  objectFit="cover"
                  sx={{
                    width: { xs: 190, md: 215 },
                    borderRadius: 2,
                    boxShadow: 2,
                    mx: 'auto',
                    mb: 1.5,
                  }}
                  imgProps={{ style: { objectPosition: 'top center' } }}
                />
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>
                  {directorMessage.name}
                </Typography>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>
                  {directorMessage.designation}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  C-MET, MeitY, Govt. of India
                </Typography>
              </Grid>

              <Grid item xs={12} sm={8} md={9}>
                <Typography
                  variant="h5"
                  component="h3"
                  gutterBottom
                  sx={{ fontWeight: 700, color: 'secondary.main' }}
                >
                  {directorMessage.greeting}
                </Typography>
                {directorMessage.bodyParagraphs?.slice(0, 2).map((para, i) => (
                  <Typography
                    key={i}
                    variant="body1"
                    color="text.secondary"
                    paragraph
                    sx={{ lineHeight: 1.7 }}
                  >
                    {para}
                  </Typography>
                ))}
                <NextLink href="/about" passHref legacyBehavior>
                  <Button variant="outlined" color="primary" sx={{ fontWeight: 600, mt: 1 }}>
                    {t('common.readMore')} »
                  </Button>
                </NextLink>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Box>

      {/* 5. Tec-Verse-style Indigenous Technologies & R&D Carousel (Lazy Viewport) */}
      <LazyViewportSection minHeight={440} cards={3}>
        <HomeTechShowcaseCarousel products={products} rndAreas={rndAreas} />
      </LazyViewportSection>

      {/* 5B. R&D Activities & Thrust Areas Marquee (Lazy Viewport) */}
      <LazyViewportSection minHeight={430} cards={3}>
        <HomeRndMarquee rndAreas={rndAreas} />
      </LazyViewportSection>

      {/* 6. Three Laboratories / Centres */}
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <SectionTitle
            title={t('nav.centres')}
            subtitle="Integrated R&D across three state-of-the-art campus locations in India"
          />

          <Grid container spacing={3}>
            {centres.map((lab) => (
              <Grid item xs={12} md={4} key={lab.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <ProgressiveImage
                    src={lab.imageUrl}
                    alt={lab.name}
                    height={190}
                  />
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1 }}>
                      {lab.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="primary.main"
                      sx={{ fontWeight: 600, display: 'block', mb: 1.5 }}
                    >
                      Head: {lab.centreHead}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2, lineHeight: 1.6 }}
                    >
                      {lab.overview.slice(0, 150)}...
                    </Typography>

                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                      Thrust Areas:
                    </Typography>
                    <Stack spacing={0.5}>
                      {lab.coreThrustAreas.slice(0, 2).map((thrust, i) => (
                        <Typography key={i} variant="caption" color="text.secondary">
                          • {thrust}
                        </Typography>
                      ))}
                    </Stack>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <NextLink href={`/centres/${lab.id}`} passHref legacyBehavior>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        fullWidth
                        sx={{ fontWeight: 600 }}
                      >
                        View {lab.shortName} Details
                      </Button>
                    </NextLink>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 6B. Interactive Photo Gallery Marquee (Lazy Viewport) */}
      <LazyViewportSection minHeight={440} cards={3}>
        <HomeGalleryCarousel photos={galleryPhotos} />
      </LazyViewportSection>

      {/* 6C. Tec-Verse-style Media Coverage & C-MET Video Marquee (Lazy Viewport) */}
      <LazyViewportSection minHeight={480} cards={3}>
        <HomeMediaVideos />
      </LazyViewportSection>

      {/* 7. Special Flagship Facilities: RoHS & CoE E-Waste */}
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: 'background.subtle' }}>
        <Container maxWidth="xl">
          <Grid container spacing={4}>
            {/* RoHS Banner */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={2}
                sx={{
                  p: { xs: 3, md: 4 },
                  height: '100%',
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <VerifiedIcon color="success" />
                    <Chip
                      label="NABL Accredited Facility"
                      color="success"
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>
                  <Typography
                    variant="h4"
                    component="h3"
                    sx={{ fontWeight: 700, mb: 1.5, color: 'secondary.main' }}
                  >
                    {t('nav.rohsServices')}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    paragraph
                    sx={{ lineHeight: 1.7 }}
                  >
                    C-MET provides testing services for Restriction of Hazardous Substances (RoHS)
                    in accordance with E-Waste (Management) Rules and IEC 62321 standards.
                    Comprehensive quantitative analysis of Lead (Pb), Cadmium (Cd), Mercury (Hg),
                    Hexavalent Chromium (Cr6+), PBB, PBDE, and Phthalates.
                  </Typography>
                </Box>
                <NextLink href="/services/rohs" passHref legacyBehavior>
                  <Button
                    variant="contained"
                    color="success"
                    sx={{ fontWeight: 600, alignSelf: 'flex-start' }}
                  >
                    RoHS Scope & Tariff Details »
                  </Button>
                </NextLink>
              </Paper>
            </Grid>

            {/* CoE E-Waste Banner */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={2}
                className="cmet-interactive-card"
                sx={{
                  p: { xs: 3, md: 4 },
                  height: '100%',
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  '&:hover': { boxShadow: 6 },
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <RecyclingIcon color="primary" />
                    <Chip
                      label="MeitY & GoT Initiative"
                      color="primary"
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>
                  <Typography
                    variant="h4"
                    component="h3"
                    sx={{ fontWeight: 700, mb: 1.5, color: 'secondary.main' }}
                  >
                    {t('nav.coeEwaste')}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    paragraph
                    sx={{ lineHeight: 1.7 }}
                  >
                    Centre of Excellence (CoE) in E-Waste Management has been established at C-MET
                    Hyderabad to create a self-sustaining ecosystem capable of processing India’s
                    e-waste, recovering critical and strategic metals (Au, Ag, Cu, Li, Co) and
                    providing tech transfer to industries.
                  </Typography>
                </Box>
                <NextLink href="/facilities/coe-ewaste" passHref legacyBehavior>
                  <Button
                    variant="contained"
                    color="primary"
                    sx={{ fontWeight: 600, alignSelf: 'flex-start' }}
                  >
                    Explore CoE E-Waste Facility »
                  </Button>
                </NextLink>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 8. Active Tenders & Procurement Quick View */}
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <SectionTitle
            title={t('nav.tenders')}
            subtitle="Active procurement tenders, Expressions of Interest, and Corrigenda"
            action={
              <NextLink href="/tenders" passHref legacyBehavior>
                <Button variant="contained" color="primary" sx={{ fontWeight: 600 }}>
                  {t('common.viewAll')} {t('nav.tenders')} »
                </Button>
              </NextLink>
            }
          />
          <DataTable columns={tenderColumns} data={tenders} />
        </Container>
      </Box>

      {/* 9. Statutory & Institutional Quick Links Widget */}
      <Box sx={{ py: 6, bgcolor: 'background.subtle', borderTop: 1, borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <SectionTitle
            title={t('home.statutoryTitle')}
            subtitle="Direct access to governing bylaws, statutory disclosures, annual reports, and grievance portals"
          />

          <Grid container spacing={2}>
            {statutoryLinks.map((item, index) => (
              <Grid item xs={6} sm={4} md={3} key={index}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    height: '100%',
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    border: 1,
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: 2,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box sx={{ color: 'primary.main', display: 'flex' }}>{item.icon}</Box>
                  {item.external ? (
                    <Link
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        color: 'text.primary',
                        textDecoration: 'none',
                        '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                      }}
                    >
                      {item.title} ↗
                    </Link>
                  ) : (
                    <NextLink href={item.href} passHref legacyBehavior>
                      <Link
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          color: 'text.primary',
                          textDecoration: 'none',
                          cursor: 'pointer',
                          '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                        }}
                      >
                        {item.title} »
                      </Link>
                    </NextLink>
                  )}
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 9B. Institutional Ecosystem & Branding Partners Marquee (Lazy Viewport) */}
      <LazyViewportSection minHeight={340} cards={4}>
        <HomePartnersStrip />
      </LazyViewportSection>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }) {
  const [announcements, heroSlides, centres, rndAreas, directorMessage, tenders, products] =
    await Promise.all([
      getAnnouncements(locale || 'en'),
      getHeroSlides(locale || 'en'),
      getCentres(locale || 'en'),
      getResearchAreas(locale || 'en'),
      getDirectorMessage(locale || 'en'),
      getTenders('Active', locale || 'en'),
      getProducts(locale || 'en'),
    ]);

  const { items: galleryItems } = queryGalleryItems({
    scope: 'public',
    locale: locale || 'en',
  });

  const slimHeroSlides = (heroSlides || []).slice(0, 10).map((s) => ({
    id: s.id || '',
    badge: s.badge || '',
    title: s.title || '',
    subtitle: s.subtitle || '',
    imageUrl: s.imageUrl || '',
    alt: s.alt || '',
    link: s.link || '',
    ctaLabel: s.ctaLabel || '',
  }));

  const slimCentres = (centres || []).map((c) => ({
    id: c.id || '',
    name: c.name || '',
    shortName: c.shortName || '',
    centreHead: c.centreHead || '',
    imageUrl: c.imageUrl || '',
    overview: String(c.overview || '').slice(0, 165),
    coreThrustAreas: Array.isArray(c.coreThrustAreas) ? c.coreThrustAreas.slice(0, 2) : [],
  }));

  const slimRndAreas = (rndAreas || []).slice(0, 9).map((r) => ({
    id: r.id || '',
    shortTitle: r.shortTitle || '',
    title: r.title || '',
    summary: r.summary || '',
    associatedCentres: Array.isArray(r.associatedCentres) ? r.associatedCentres : [],
    imageUrl: r.imageUrl || '',
  }));

  const slimTenders = (tenders || []).slice(0, 6).map((td) => ({
    id: td.id || '',
    tenderNo: td.tenderNo || '',
    description: td.description || '',
    centre: td.centre || '',
    closingDate: td.closingDate || '',
  }));

  const slimProducts = (products || []).slice(0, 6).map((p) => ({
    id: p.id || '',
    slug: p.slug || '',
    trl: p.trl || '',
    category: p.category || '',
    title: p.title || '',
    summary: p.summary || '',
    centre: p.centre || '',
  }));

  return {
    props: {
      announcements: (announcements || []).slice(0, 8),
      heroSlides: slimHeroSlides,
      centres: slimCentres,
      rndAreas: slimRndAreas,
      directorMessage,
      tenders: slimTenders,
      products: slimProducts,
      galleryPhotos: (galleryItems || []).slice(0, 8),
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 15,
  };
}
