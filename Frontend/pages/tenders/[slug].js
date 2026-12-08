import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeDetailPageView from '@/components/templates/NoticeDetailPageView';
import { getNoticeBySlug, getCentres } from '@/lib/api';

export default function TenderDetailPage({ notice, centres = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeDetailPageView
      notice={notice}
      sectionTitle={t('nav.activeTenders')}
      listHref="/tenders"
      centres={centres}
    />
  );
}

export async function getServerSideProps({ params, locale }) {
  const [notice, centres] = await Promise.all([
    getNoticeBySlug(params.slug, locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  if (!notice || notice.type !== 'tender') {
    return { notFound: true };
  }
  return {
    props: {
      notice,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
