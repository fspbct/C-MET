import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import NoticeListPageView from '@/components/templates/NoticeListPageView';
import { getNotices } from '@/lib/api';

export default function InternshipsPage({ notices = [] }) {
  const { t } = useTranslation('common');
  return (
    <NoticeListPageView
      title={t('nav.internships')}
      subtitle="Student Internships, Project Work, and Dissertation Training Guidelines at C-MET"
      description="Academic internship and student training notifications at C-MET laboratories."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.jobs'), href: '/jobs' },
        { label: t('nav.internships') },
      ]}
      notices={notices}
      headerLink={{ label: t('nav.activeJobs'), href: '/jobs' }}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const notices = await getNotices({
    type: 'internship',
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
