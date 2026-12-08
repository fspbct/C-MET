import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function JobsArchivePage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.jobsArchival')}
      subtitle="Historical Recruitment Advertisements & Walk-In Notifications"
      description="Archived career and recruitment notifications from C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.jobs'), href: '/jobs' },
        { label: t('nav.jobsArchival') },
      ]}
      notices={notices}
      detailBasePath="/jobs"
      isArchive
      headerLink={{ label: t('nav.activeJobs'), href: '/jobs' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'job',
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
