import React from 'react';
import NextLink from 'next/link';
import { useTranslation } from 'next-i18next';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import DetailPageTemplate from '@/components/templates/DetailPageTemplate';
import { getSidebarNav } from '@/lib/navigation';

/**
 * Shared Services & Pilot Facilities Page View over DetailPageTemplate
 */
export default function ServiceFacilityPageView({
  group = 'services',
  item,
  centres = [],
  activeHref,
}) {
  const { t, i18n } = useTranslation('common');
  const isHi = i18n.language === 'hi';

  if (!item) return null;

  const sidebarLinks = getSidebarNav(group, activeHref, t).map((navItem) => ({
    label: navItem.label,
    href: navItem.href,
  }));

  const centre = centres.find((c) => c.id === item.centreId) || centres[0];

  const contactCard = centre
    ? {
        name: centre.centreHead,
        role: `${centre.shortName} — ${centre.role}`,
        email: centre.contact?.email,
        phone: centre.contact?.phones?.[0],
        address: centre.contact?.address,
      }
    : undefined;

  const relatedLinks = [
    ...(centre ? [{ label: centre.name, href: `/centres/${centre.id}` }] : []),
    ...sidebarLinks.filter((l) => l.href !== activeHref),
  ];

  const extraContent = (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        mt: 3,
        borderRadius: 2,
        bgcolor: 'primary.lighter',
        borderColor: 'primary.main',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
      >
        <div>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark' }}>
            {isHi ? 'परीक्षण / उपयोग पूछताछ और स्लॉट बुकिंग' : 'Testing, Booking & Collaboration Inquiries'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isHi
              ? 'नमूना जमा करने, शुल्क विवरण या तकनीकी परामर्श के लिए सी-मेट से संपर्क करें।'
              : 'Submit sample testing requests, pilot batch inquiries, or facility collaboration queries.'}
          </Typography>
        </div>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          {item.externalPortalUrl && (
            <Button
              variant="contained"
              color="primary"
              href={item.externalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon />}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {isHi ? 'समर्पित पोर्टल खोलें' : 'Visit Dedicated Portal'}
            </Button>
          )}
          <NextLink href="/contact#inquiry-form" passHref legacyBehavior>
            <Button
              variant={item.externalPortalUrl ? 'outlined' : 'contained'}
              color="primary"
              startIcon={<ContactMailIcon />}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {t('nav.contact')}
            </Button>
          </NextLink>
        </Stack>
      </Stack>
    </Paper>
  );

  return (
    <DetailPageTemplate
      title={item.title}
      subtitle={item.subtitle}
      description={item.lead}
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        {
          label: group === 'facilities' ? t('nav.facilities') : t('nav.services'),
          href: group === 'facilities' ? '/facilities/cmet' : '/services/rohs',
        },
        { label: item.title },
      ]}
      badge={item.badge}
      imageUrl={item.imageUrl}
      lead={item.lead}
      sections={item.sections || []}
      specifications={item.specifications || []}
      contactCard={contactCard}
      relatedLinks={relatedLinks}
      extraContent={extraContent}
    />
  );
}
