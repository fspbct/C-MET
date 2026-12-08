import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function JobsPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.activeJobs')}
      subtitle={t('home.jobsDesc')}
      description="Current career opportunities, research fellowships (JRF/RA), and walk-in interview notices across C-MET Pune, Hyderabad, and Thrissur."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.jobs') },
      ]}
      notices={notices}
      detailBasePath="/jobs"
      headerLink={{ label: t('nav.jobsArchival'), href: '/archive/jobs' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'job',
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
