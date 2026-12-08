import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function TendersArchivePage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.tendersArchival')}
      subtitle="Closed Procurement Notices, Past Tenders & Awarded Contracts"
      description="Archived tender notifications and historical procurement documents from C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders'), href: '/tenders' },
        { label: t('nav.tendersArchival') },
      ]}
      notices={notices}
      detailBasePath="/tenders"
      isArchive
      headerLink={{ label: t('nav.activeTenders'), href: '/tenders' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'tender',
    workflowMode: 'archived',
    locale: locale || 'en',
  });
  return {
    props: {
      notices,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
