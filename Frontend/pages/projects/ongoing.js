import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import ProjectsListPageView from '@/components/templates/ProjectsListPageView';
import { getProjects } from '@/lib/api';

export default function OngoingProjectsPage({ projects = [] }) {
  const { t } = useTranslation('common');
  return (
    <ProjectsListPageView
      title={t('nav.ongoingProjects')}
      subtitle="Active Sponsored & Grant-in-Aid Research Projects"
      description="Ongoing R&D projects funded by MeitY, DST, DRDO, and industry partners at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.allProjects'), href: '/projects' },
        { label: t('nav.ongoingProjects') },
      ]}
      projects={projects}
      headerLinks={[{ label: t('nav.completedProjects'), href: '/projects/completed' }]}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const projects = await getProjects({ status: 'ongoing', locale: locale || 'en' });
  return {
    props: {
      projects,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
