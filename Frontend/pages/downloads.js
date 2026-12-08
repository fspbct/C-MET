import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import PdfListTemplate from '@/components/templates/PdfListTemplate';
import { getDownloads } from '@/lib/api';

export default function DownloadsPage({ downloads = [] }) {
  const { t } = useTranslation('common');

  const documents = downloads.map((item) => {
    const firstFile = Array.isArray(item.files) && item.files[0];
    return {
      id: item.id,
      title: item.title,
      category: item.category || 'General',
      date: item.publishedOn || '',
      refNo: item.centre || 'All Centres',
      fileUrl: firstFile?.url || 'https://cmet.gov.in/index.php/download',
      fileSize: firstFile?.sizeKb ? `${Math.round(firstFile.sizeKb)} KB` : 'PDF',
      isNew: Boolean(item.isNew),
    };
  });

  const categories = [...new Set(documents.map((d) => d.category).filter(Boolean))];

  return (
    <PdfListTemplate
      title={t('nav.downloads')}
      subtitle="Official Application Forms, Testing Tariffs, Guidelines & Statutory Manuals"
      description="Download official C-MET recruitment application forms, RoHS/SAIF requisition forms, and statutory governance manuals."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.about'), href: '/about' },
        { label: t('nav.downloads') },
      ]}
      documents={documents}
      categories={categories}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const downloads = await getDownloads(locale || 'en');
  return {
    props: {
      downloads,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
