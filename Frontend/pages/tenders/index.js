import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function TendersPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.activeTenders')}
      subtitle={t('home.tendersDesc')}
      description="Active procurement notices, global tenders, and corrigenda issued by C-MET Pune, Hyderabad, and Thrissur."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders') },
      ]}
      notices={notices}
      detailBasePath="/tenders"
      headerLink={{ label: t('nav.tendersArchival'), href: '/archive/tenders' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'tender',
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
