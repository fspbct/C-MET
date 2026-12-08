import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function DeputationsArchivePage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.deputationsArchival')}
      subtitle="Deputation & Ex-Deputation Administrative Orders"
      description="Archived and active deputation notices at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders'), href: '/tenders' },
        { label: t('nav.deputationsArchival') },
      ]}
      notices={notices}
      isArchive
      headerLink={{ label: t('nav.circularsArchival'), href: '/archive/circulars' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'deputation',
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
