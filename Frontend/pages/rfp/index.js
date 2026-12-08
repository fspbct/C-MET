import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function RfpPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.rfp')}
      subtitle="Requests for Proposal for Sponsored R&D, Pilot Infrastructure & Technical Services"
      description="Active Requests for Proposal (RFP) published by C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders'), href: '/tenders' },
        { label: t('nav.rfp') },
      ]}
      notices={notices}
      detailBasePath="/rfp"
      headerLink={{ label: t('nav.activeTenders'), href: '/tenders' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'rfp',
    workflowMode: 'published',
    locale: locale || 'en',
  });
  return {
    props: {
      notices,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
