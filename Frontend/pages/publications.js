import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ListingTableTemplate from '@/components/templates/ListingTableTemplate';
import { getPublications } from '@/lib/api';

const KIND_LABELS = {
  publication: 'Journal Publication',
  patent: 'Granted Patent',
  annual_report: 'Annual Report',
};

export default function PublicationsPage({ publications = [] }) {
  const { t } = useTranslation('common');

  const kinds = [...new Set(publications.map((p) => p.kind).filter(Boolean))];
  const centres = [...new Set(publications.map((p) => p.centre).filter(Boolean))];
  const years = [...new Set(publications.map((p) => String(p.year || '')).filter(Boolean))].sort(
    (a, b) => Number(b) - Number(a)
  );

  const normalized = publications.map((p) => ({
    ...p,
    yearStr: String(p.year || ''),
  }));

  const filters = [
    ...(kinds.length > 0
      ? [
          {
            id: 'kind',
            label: 'Type',
            options: kinds.map((k) => ({ label: KIND_LABELS[k] || k, value: k })),
          },
        ]
      : []),
    ...(centres.length > 0
      ? [{ id: 'centre', label: t('common.centre'), options: centres.map((c) => ({ label: c, value: c })) }]
      : []),
    ...(years.length > 0
      ? [{ id: 'yearStr', label: 'Year', options: years.map((y) => ({ label: y, value: y })) }]
      : []),
  ];

  const columns = [
    {
      id: 'title',
      label: t('common.title'),
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
            {row.title}
          </Typography>
          {row.authors && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {row.authors}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'journalOrAgency',
      label: 'Journal / Patent / Issuer',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" color="text.secondary">
          {row.journalOrAgency || 'C-MET'}
        </Typography>
      ),
    },
    {
      id: 'kind',
      label: 'Category',
      sortable: true,
      render: (row) => (
        <Chip
          label={KIND_LABELS[row.kind] || row.kind}
          size="small"
          color={row.kind === 'patent' ? 'secondary' : row.kind === 'annual_report' ? 'primary' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      id: 'year',
      label: 'Year',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row.year || '—'} ({row.centre || 'C-MET'})
        </Typography>
      ),
    },
    {
      id: 'action',
      label: t('common.action'),
      render: (row) => {
        const firstFile = Array.isArray(row.files) && row.files[0];
        return firstFile ? (
          <Button
            size="small"
            variant="outlined"
            color="error"
            href={firstFile.url}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<PictureAsPdfIcon fontSize="small" />}
          >
            PDF
          </Button>
        ) : (
          <Typography variant="caption" color="text.secondary">
            Indexed
          </Typography>
        );
      },
    },
  ];

  return (
    <ListingTableTemplate
      title={t('nav.publications')}
      subtitle="Peer-Reviewed Journal Publications, Granted Patents & Annual Reports"
      description="Scientific research publications, granted intellectual property patents, and institutional annual reports of C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.publications') },
      ]}
      columns={columns}
      data={normalized}
      filters={filters}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const publications = await getPublications({ locale: locale || 'en' });
  return {
    props: {
      publications,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
