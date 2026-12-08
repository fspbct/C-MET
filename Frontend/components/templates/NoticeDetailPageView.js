import React from 'react';
import { useTranslation } from 'next-i18next';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DetailPageTemplate from '@/components/templates/DetailPageTemplate';

/**
 * Shared Detail Page View for [slug] Notice Routes (/tenders/[slug], /jobs/[slug], /expression-of-interest/[slug], /rfp/[slug])
 */
export default function NoticeDetailPageView({
  notice,
  sectionTitle,
  listHref,
  centres = [],
}) {
  const { t } = useTranslation('common');
  if (!notice) return null;

  const matchedCentre = centres.find(
    (c) =>
      c.id.toLowerCase() === String(notice.centre || '').toLowerCase() ||
      c.shortName.toLowerCase().includes(String(notice.centre || '').toLowerCase())
  );

  const specifications = [
    { label: t('common.refNo'), value: notice.refNo || notice.id },
    { label: t('common.centre'), value: notice.centre || 'Pune' },
    { label: t('common.publishedOn'), value: notice.publishedOn || '—' },
    ...(notice.closingOn ? [{ label: t('common.lastDate'), value: notice.closingOn }] : []),
    {
      label: 'Workflow Status',
      value: notice.workflowStatus === 'archived' ? t('common.archived') : t('common.active'),
    },
  ];

  const sections = [
    {
      title: sectionTitle || notice.title,
      content: notice.description || notice.summary,
    },
  ];

  const files = Array.isArray(notice.files) ? notice.files : [];
  const extraContent =
    files.length > 0 ? (
      <Paper variant="outlined" sx={{ p: 3, mt: 3, borderRadius: 2 }}>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2 }}>
          {t('common.downloadPdf')}
        </Typography>
        <Stack spacing={1.5}>
          {files.map((file, idx) => (
            <Button
              key={`${file.url}-${idx}`}
              variant="outlined"
              color="error"
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<PictureAsPdfIcon />}
              endIcon={<OpenInNewIcon fontSize="small" />}
              sx={{ justifyContent: 'space-between', textTransform: 'none', py: 1.2 }}
            >
              <span>
                {file.name}
                {file.sizeKb ? ` (${Math.round(file.sizeKb)} KB)` : ''}
              </span>
            </Button>
          ))}
        </Stack>
      </Paper>
    ) : null;

  const contactCard = matchedCentre
    ? {
        name: matchedCentre.centreHead,
        role: matchedCentre.name,
        email: matchedCentre.contact?.email,
        phone: matchedCentre.contact?.phones?.[0],
        address: matchedCentre.contact?.address,
      }
    : undefined;

  return (
    <DetailPageTemplate
      title={notice.title}
      subtitle={`${notice.refNo || ''} • ${notice.centre || 'C-MET'}`}
      description={notice.summary || notice.title}
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: sectionTitle, href: listHref },
        { label: notice.refNo || notice.title },
      ]}
      badge={String(notice.type || 'NOTICE').toUpperCase()}
      lead={notice.summary}
      sections={sections}
      specifications={specifications}
      contactCard={contactCard}
      relatedLinks={[
        { label: `Back to ${sectionTitle}`, href: listHref },
        { label: t('nav.contact'), href: '/contact' },
      ]}
      extraContent={extraContent}
    />
  );
}
