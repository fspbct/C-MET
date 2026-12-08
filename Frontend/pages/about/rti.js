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
import Alert from '@mui/material/Alert';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getCentres, getGeneralInfoContent } from '@/lib/api';
import { getSidebarNav } from '@/lib/navigation';

const RTI_DISCLOSURES = [
  'Particulars of organization, functions, and duties (Society Memorandum of Association & Byelaws).',
  'Powers and duties of officers and employees (Delegation of Powers).',
  'Procedure followed in decision-making process, including channels of supervision and accountability.',
  'Norms set for the discharge of functions and Citizen Charter service commitments.',
  'Rules, regulations, instructions, manuals, and records held or used for discharging functions.',
  'Categories of documents held under institutional control (Annual Reports, Tender & Procurement Notices, Recruitment Rules).',
  'Arrangement for consultation with or representation by members of the public in policy formulation.',
  'Directory of officers and employees across Pune (HQ), Hyderabad, and Thrissur laboratories.',
  'Budget allocation, plans, proposed expenditures, and reports on disbursements.',
  'Names, designations, and contact particulars of Public Information Officers and Appellate Authorities.',
];

export default function RtiPage({ centres = [], generalInfo = {} }) {
  const { t, i18n } = useTranslation('common');
  const isHi = i18n.language === 'hi';

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.rtiInfo'), href: '/about/rti' },
  ];

  const sidebarNav = getSidebarNav('about', '/about/rti', t);
  const officers = [
    ...(generalInfo.grievanceOfficers || []),
    ...centres.map((c) => ({
      role: isHi ? `नोडल केंद्र प्रमुख (${c.shortName})` : `Nodal Centre Head (${c.shortName})`,
      name: c.centreHead,
      designation: c.role,
      address: c.contact?.address || '',
      email: c.contact?.email || '',
    })),
  ];

  const sections = [
    {
      id: 'section-4-1-b',
      title: t('rtiPage.disclosuresTitle'),
      content: isHi
        ? 'सूचना का अधिकार अधिनियम, 2005 की धारा 4(1)(ख) के अनुपालन में सी-मेट निम्नलिखित संस्थागत विवरण सार्वजनिक रूप से उपलब्ध कराता है:'
        : 'In compliance with Section 4(1)(b) of the Right to Information Act, 2005, C-MET publishes the following statutory proactive disclosures:',
      listItems: RTI_DISCLOSURES,
      customContent: (
        <Paper
          variant="outlined"
          sx={{ p: 2.5, mt: 3, bgcolor: 'primary.lighter', borderColor: 'primary.main' }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                {isHi ? 'ऑनलाइन आरटीआई पोर्टल (भारत सरकार)' : 'Online RTI Application Portal'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {isHi
                  ? 'भारत सरकार के आधिकारिक आरटीआई ऑनलाइन पोर्टल के माध्यम से ऑनलाइन आवेदन और प्रथम अपील दर्ज करें।'
                  : 'Submit RTI applications and first appeals online via the official Government of India RTI portal.'}
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              href="https://rtionline.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon />}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {t('rtiPage.portalCta')}
            </Button>
          </Stack>
        </Paper>
      ),
    },
    {
      id: 'rti-officers',
      title: t('rtiPage.officersTitle'),
      content: isHi
        ? 'सी-मेट मुख्यालय (पुणे) तथा क्षेत्रीय प्रयोगशालाओं (हैदराबाद और त्रिशूर) के नामित प्राधिकारी एवं संपर्क विवरण:'
        : 'Designated authorities and nodal contacts across C-MET HQ Pune, Hyderabad, and Thrissur laboratories:',
      customContent: (
        <Box>
          <TableContainer component={Paper} variant="outlined" sx={{ my: 2 }}>
            <Table size="small" aria-label={t('rtiPage.officersTitle')}>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Name & Designation</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Centre Address</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {officers.map((officer, idx) => (
                  <TableRow key={`${officer.name}-${idx}`} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{officer.role}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {officer.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {officer.designation}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'pre-line', fontSize: '0.82rem' }}>
                      {officer.address}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                      {officer.email}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Alert severity="info" sx={{ mt: 2 }}>
            {isHi
              ? 'नोट: सभी केंद्रों के लिए अद्यतन सीपीआईओ / प्रथम अपीलीय प्राधिकारी कार्यालय आदेश आधिकारिक सी-मेट परिपत्रों के अनुसार सत्यापित किए जा रहे हैं।'
              : 'Note: Specific centre-wise CPIO & First Appellate Authority office order updates are linked from official C-MET circulars (see RTI attachments below).'}
          </Alert>
        </Box>
      ),
    },
  ];

  const attachments = [
    {
      title: 'C-MET Act and Rules (Memorandum of Association & Byelaws)',
      href: 'https://cmet.gov.in/sites/default/files/RTI/Byelaws.pdf',
      external: true,
    },
    {
      title: 'Delegation of Financial & Administrative Powers',
      href: 'https://cmet.gov.in/sites/default/files/RTI/DELEGATION%20OF%20POWERS.pdf',
      external: true,
    },
    {
      title: 'C-MET Citizen Charter (Official Document)',
      href: '/about/citizen-charter',
    },
  ];

  return (
    <StaticContentTemplate
      title={t('rtiPage.title')}
      subtitle={t('rtiPage.subtitle')}
      description="Right to Information (RTI) Act 2005 Section 4(1)(b) proactive disclosures, CPIO contacts, Byelaws, and Delegation of Powers for C-MET."
      breadcrumbs={breadcrumbs}
      lead={t('rtiPage.lead')}
      sections={sections}
      sidebarNav={sidebarNav}
      attachments={attachments}
      lastUpdated="2026-10-21"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [centres, generalInfo] = await Promise.all([
    getCentres(locale || 'en'),
    getGeneralInfoContent(locale || 'en'),
  ]);

  return {
    props: {
      centres,
      generalInfo,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
