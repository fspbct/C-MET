import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getPoshActContent } from '@/lib/api';

function DocumentList({ documents = [] }) {
  return (
    <List sx={{ width: '100%', py: 1 }}>
      {documents.map((doc, idx) => (
        <ListItem
          key={idx}
          component={Paper}
          variant="outlined"
          sx={{
            mb: 1.5,
            p: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
              <PictureAsPdfIcon fontSize="large" />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {doc.title}
                </Typography>
              }
              secondary="Official Statutory Document (PDF)"
            />
          </Box>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            endIcon={<OpenInNewIcon fontSize="small" />}
            sx={{ whiteSpace: 'nowrap', alignSelf: { xs: 'stretch', sm: 'center' } }}
          >
            View / Download
          </Button>
        </ListItem>
      ))}
    </List>
  );
}

export default function PoshActPage({ content = {} }) {
  const { t } = useTranslation('common');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
    { label: t('nav.poshAct'), href: '/about/posh-act', active: true },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  const sections = [
    {
      id: 'statutory-documents',
      title: 'Statutory Guidelines & Committee Constitution',
      content: 'Official notifications, statutory rules, handbook, and Internal Complaints Committee (ICC) constitution under the POSH Act, 2013:',
      customContent: <DocumentList documents={content.documents || []} />,
    },
  ];

  return (
    <StaticContentTemplate
      title={content.title || t('nav.poshAct')}
      subtitle={content.subtitle}
      description="Compliance with The Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013 at C-MET"
      breadcrumbs={breadcrumbs}
      lead={content.lead}
      sections={sections}
      sidebarNav={sidebarNav}
      attachments={content.attachments || []}
      lastUpdated={content.lastUpdated}
    />
  );
}

export async function getStaticProps({ locale }) {
  const content = await getPoshActContent();

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}

