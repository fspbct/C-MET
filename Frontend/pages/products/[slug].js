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
import { getProductBySlug, getCentres } from '@/lib/api';

export default function ProductDetailPage({ product, centres = [] }) {
  const { t } = useTranslation('common');
  if (!product) return null;

  const matchedCentre = centres.find(
    (c) =>
      c.id.toLowerCase() === String(product.centre || '').toLowerCase() ||
      c.shortName.toLowerCase().includes(String(product.centre || '').toLowerCase())
  );

  const specs = [
    { label: 'Category', value: product.category || 'Electronic Material' },
    { label: 'TRL Status', value: product.trl || 'TRL 7' },
    { label: t('common.centre'), value: product.centre || 'Pune' },
    ...(Array.isArray(product.specifications) ? product.specifications : []),
  ];

  const files = Array.isArray(product.files) ? product.files : [];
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
      title={product.title}
      subtitle={`${product.category || ''} • ${product.centre || 'C-MET'}`}
      description={product.summary}
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.productsList'), href: '/products' },
        { label: product.title },
      ]}
      badge={product.trl || product.category}
      lead={product.summary}
      sections={[{ title: 'Technology & Product Overview', content: product.summary }]}
      specifications={specs}
      contactCard={
        matchedCentre
          ? {
              name: matchedCentre.centreHead,
              role: `${matchedCentre.shortName} — ${matchedCentre.role}`,
              email: matchedCentre.contact?.email,
              phone: matchedCentre.contact?.phones?.[0],
              address: matchedCentre.contact?.address,
            }
          : undefined
      }
      relatedLinks={[
        { label: t('nav.productsList'), href: '/products' },
        { label: t('nav.eoi'), href: '/expression-of-interest' },
        { label: t('nav.contact'), href: '/contact#inquiry-form' },
      ]}
      extraContent={extraContent}
    />
  );
}

export async function getServerSideProps({ params, locale }) {
  const [product, centres] = await Promise.all([
    getProductBySlug(params.slug, locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  if (!product) {
    return { notFound: true };
  }
  return {
    props: {
      product,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
