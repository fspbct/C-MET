import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function CircularsArchivePage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.circularsArchival')}
      subtitle="Official Circulars, Office Orders & Public Notifications"
      description="Circulars, office orders, and institutional notifications issued by C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders'), href: '/tenders' },
        { label: t('nav.circularsArchival') },
      ]}
      notices={notices}
      isArchive
      headerLink={{ label: t('nav.downloads'), href: '/downloads' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'circular',
    workflowMode: 'all_public',
    locale: locale || 'en',
  });
  return {
    props: {
      notices,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
