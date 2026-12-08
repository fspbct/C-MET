import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function ExpressionOfInterestPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.eoi')}
      subtitle={t('home.eoiDesc')}
      description="Technologies available for commercial transfer and Expressions of Interest (EoI) from C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.tenders'), href: '/tenders' },
        { label: t('nav.eoi') },
      ]}
      notices={notices}
      detailBasePath="/expression-of-interest"
      headerLink={{ label: t('nav.productsList'), href: '/products' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'eoi',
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
