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
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getGeneralInfoContent } from '@/lib/api';

function OfficersTable({ officers = [] }) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ my: 2 }}>
      <Table size="small" aria-label="Officers directory">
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
          {officers.map((officer, idx) => (
            <TableRow key={idx} hover>
              <TableCell sx={{ fontWeight: 600 }}>{officer.role}</TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>{officer.name}</TableCell>
              <TableCell sx={{ whiteSpace: 'pre-line', fontSize: '0.85rem' }}>{officer.address}</TableCell>
              <TableCell>{officer.designation}</TableCell>
              <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{officer.email}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function GeneralInformationPage({ content = {} }) {
  const { t } = useTranslation('common');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
    { label: t('nav.generalInfo'), href: '/about/general-information', active: true },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  const sectionsWithTables = [
    {
      id: 'grievance-officers',
      title: 'Public Grievance Officer, Staff Grievance Officer and Assistant Public Grievance Officer',
      content: 'Official designated officers for public and staff grievance redressal at C-MET:',
      customContent: <OfficersTable officers={content.grievanceOfficers || []} />,
    },
    {
      id: 'special-category',
      title: 'Persons with Disability / SC / ST / OBC / EWS Liaison Officers',
      content: 'Designated liaison officers for special categories and equal opportunities:',
      customContent: <OfficersTable officers={content.specialCategoryOfficers || []} />,
    },
    {
      id: 'vigilance-officers',
      title: 'Vigilance Officers (VOs)',
      content: 'Designated Vigilance Officers overseeing institutional integrity across C-MET laboratories:',
      customContent: <OfficersTable officers={content.vigilanceOfficers || []} />,
    },
  ];

  return (
    <StaticContentTemplate
      title={content.title || t('nav.generalInfo')}
      subtitle={content.subtitle}
      description="General Information and designated officers for Grievances, Liaison and Vigilance at C-MET"
      breadcrumbs={breadcrumbs}
      lead={content.lead}
      sections={sectionsWithTables}
      sidebarNav={sidebarNav}
      attachments={content.attachments || []}
      lastUpdated={content.lastUpdated}
    />
  );
}

export async function getStaticProps({ locale }) {
  const content = await getGeneralInfoContent();

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}

