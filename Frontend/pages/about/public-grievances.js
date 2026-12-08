import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getPublicGrievancesContent } from '@/lib/api';

function GrievanceOfficerTable({ officer }) {
  if (!officer) return null;

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ my: 2 }}>
      <Table size="small" aria-label="Public Grievance Officer details">
        <TableHead sx={{ bgcolor: 'action.hover' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>Grievances / Vigilance</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Address</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Designation</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Email ID</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow hover>
            <TableCell sx={{ fontWeight: 600 }}>{officer.role}</TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>{officer.name}</TableCell>
            <TableCell sx={{ whiteSpace: 'pre-line', fontSize: '0.85rem' }}>{officer.address}</TableCell>
            <TableCell>{officer.designation}</TableCell>
            <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{officer.email}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function PublicGrievancesPage({ content = {} }) {
  const { t } = useTranslation('common');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances', active: true },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  const sections = [
    {
      id: 'grievance-officer',
      title: 'Public Grievance Officer',
      content: "C-MET's public grievance officer is:",
      customContent: (
        <Box>
          <GrievanceOfficerTable officer={content.grievanceOfficer} />
          {content.portalLink && (
            <Paper variant="outlined" sx={{ p: 2.5, mt: 3, bgcolor: 'primary.lighter', borderColor: 'primary.main' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                    Online Grievance Lodging (CPGRAMS)
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Lodge grievances online through the Government of India Centralised Public Grievance Redress And Monitoring System.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  href={content.portalLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<OpenInNewIcon />}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  Visit CPGRAMS Portal
                </Button>
              </Stack>
            </Paper>
          )}
        </Box>
      ),
    },
  ];

  return (
    <StaticContentTemplate
      title={content.title || t('nav.publicGrievances')}
      subtitle={content.subtitle}
      description="Public Grievance Redressal Mechanism and Officer Details at C-MET"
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
  const content = await getPublicGrievancesContent();

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}

