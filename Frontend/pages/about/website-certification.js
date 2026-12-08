import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getWebsiteCertificationContent } from '@/lib/api';

export default function WebsiteCertificationPage({ content = {} }) {
  const { t } = useTranslation('common');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification', active: true },
  ];

  const sections = [
    {
      id: 'certificate-details',
      title: 'Website Certification',
      content: 'Official Security Audit Stage-II Certificate issued by C-DAC / STQC for Centre for Materials for Electronics Technology (C-MET):',
      customContent: (
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Box sx={{ mb: 3 }}>
            <Button
              variant="contained"
              color="primary"
              href="https://cmet.gov.in/sites/default/files/files/SecurityAudit-Stage-II-Certificate-by-CDAC.pdf"
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<PictureAsPdfIcon />}
              endIcon={<OpenInNewIcon />}
            >
              View Official Audit Certificate (PDF)
            </Button>
          </Box>
          <Paper
            elevation={3}
            sx={{
              display: 'inline-block',
              p: 1.5,
              bgcolor: 'background.paper',
              borderRadius: 2,
              border: 1,
              borderColor: 'divider',
              maxWidth: '100%',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://cmet.gov.in/sites/default/files/2024-03/Audit-Certificate-C-MET-Sept2019.jpg"
              alt="website certificate"
              style={{
                maxWidth: '100%',
                height: 'auto',
                display: 'block',
                borderRadius: 4,
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Official STQC / C-DAC Website Security Audit Certificate
            </Typography>
          </Paper>
        </Box>
      ),
    },
  ];

  return (
    <StaticContentTemplate
      title={content.title || t('nav.websiteCertification')}
      subtitle={content.subtitle}
      description="Official STQC and C-DAC Security Audit Certification for C-MET Website"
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
  const content = await getWebsiteCertificationContent();

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}

