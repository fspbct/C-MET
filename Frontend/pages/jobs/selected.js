import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function SelectedCandidatesPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.selectedCandidates')}
      subtitle="Screened-In Candidates, Interview Shortlists & Final Selection Lists"
      description="Results of screened-in and selected candidates for positions at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.jobs'), href: '/jobs' },
        { label: t('nav.selectedCandidates') },
      ]}
      notices={notices}
      headerLink={{ label: t('nav.activeJobs'), href: '/jobs' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'selected',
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
