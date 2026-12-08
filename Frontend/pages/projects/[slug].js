import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DetailPageTemplate from '@/components/templates/DetailPageTemplate';
import { getProjectBySlug, getCentres } from '@/lib/api';

export default function ProjectDetailPage({ project, centres = [] }) {
  const { t } = useTranslation('common');
  if (!project) return null;

  const matchedCentre = centres.find(
    (c) =>
      c.id.toLowerCase() === String(project.centre || '').toLowerCase() ||
      c.shortName.toLowerCase().includes(String(project.centre || '').toLowerCase())
  );

  const files = Array.isArray(project.files) ? project.files : [];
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
              sx={{ justifyContent: 'space-between', textTransform: 'none' }}
            >
              {file.name}
            </Button>
          ))}
        </Stack>
      </Paper>
    ) : null;

  return (
    <DetailPageTemplate
      title={project.title}
      subtitle={`${project.refNo || ''} • ${project.sponsor || ''}`}
      description={project.summary}
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.allProjects'), href: '/projects' },
        { label: project.refNo || project.title },
      ]}
      badge={String(project.status || 'ongoing').toUpperCase()}
      lead={project.summary}
      sections={[{ title: 'Project Scope & Objectives', content: project.summary }]}
      specifications={[
        { label: t('common.refNo'), value: project.refNo || project.id },
        { label: 'Sponsoring Agency', value: project.sponsor || 'MeitY' },
        { label: 'Principal Investigator', value: project.pi || 'C-MET' },
        { label: 'Duration', value: project.duration || '—' },
        { label: t('common.centre'), value: project.centre || 'Pune' },
      ]}
      contactCard={
        matchedCentre
          ? {
              name: project.pi || matchedCentre.centreHead,
              role: `${matchedCentre.shortName} — ${matchedCentre.role}`,
              email: matchedCentre.contact?.email,
              phone: matchedCentre.contact?.phones?.[0],
              address: matchedCentre.contact?.address,
            }
          : undefined
      }
      relatedLinks={[
        { label: t('nav.allProjects'), href: '/projects' },
        { label: t('nav.ongoingProjects'), href: '/projects/ongoing' },
        { label: t('nav.completedProjects'), href: '/projects/completed' },
      ]}
      extraContent={extraContent}
    />
  );
}

export async function getServerSideProps({ params, locale }) {
  const [project, centres] = await Promise.all([
    getProjectBySlug(params.slug, locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  if (!project) {
    return { notFound: true };
  }
  return {
    props: {
      project,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
