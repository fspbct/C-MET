import React from 'react';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ListingTableTemplate from '@/components/templates/ListingTableTemplate';
import { getProducts } from '@/lib/api';

export default function ProductsPage({ products = [] }) {
  const { t } = useTranslation('common');

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const centres = [...new Set(products.map((p) => p.centre).filter(Boolean))];

  const filters = [
    ...(categories.length > 0
      ? [{ id: 'category', label: 'Category', options: categories.map((c) => ({ label: c, value: c })) }]
      : []),
    ...(centres.length > 0
      ? [{ id: 'centre', label: t('common.centre'), options: centres.map((c) => ({ label: c, value: c })) }]
      : []),
  ];

  const columns = [
    {
      id: 'title',
      label: t('common.title'),
      sortable: true,
      render: (row) => (
        <Box>
          <Link
            component={NextLink}
            href={`/products/${row.slug}`}
            underline="hover"
            sx={{ fontWeight: 700, color: 'primary.main', display: 'inline-block', mb: 0.5 }}
          >
            {row.title}
          </Link>
          {row.summary && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {row.summary}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'category',
      label: 'Category',
      sortable: true,
      render: (row) => <Chip label={row.category || 'Material'} size="small" color="primary" variant="outlined" />,
    },
    {
      id: 'trl',
      label: 'TRL / Readiness',
      sortable: true,
      render: (row) => <Chip label={row.trl || 'TRL 7'} size="small" color="success" variant="outlined" />,
    },
    {
      id: 'centre',
      label: t('common.centre'),
      sortable: true,
      render: (row) => <Typography variant="body2">{row.centre || 'Pune'}</Typography>,
    },
    {
      id: 'action',
      label: t('common.action'),
      render: (row) => {
        const firstFile = Array.isArray(row.files) && row.files[0];
        return (
          <Stack direction="row" spacing={1} alignItems="center">
            {firstFile && (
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
            )}
            <NextLink href={`/products/${row.slug}`} passHref legacyBehavior>
              <Button size="small" variant="text" endIcon={<ArrowForwardIcon fontSize="small" />}>
                {t('common.readMore')}
              </Button>
            </NextLink>
          </Stack>
        );
      },
    },
  ];

  return (
    <ListingTableTemplate
      title={t('nav.productsList')}
      subtitle="Commercialized Electronic Materials, Devices & Transfer-Ready Technologies"
      description="Catalog of electronic materials, green tapes, ultra-pure metals, microwave ceramics, and sensors developed at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.productsList') },
      ]}
      columns={columns}
      data={products}
      filters={filters}
      headerAction={
        <NextLink href="/expression-of-interest" passHref legacyBehavior>
          <Button variant="outlined" size="small">
            {t('nav.eoi')}
          </Button>
        </NextLink>
      }
    />
  );
}

export async function getServerSideProps({ locale }) {
  const products = await getProducts(locale || 'en');
  return {
    props: {
      products,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
