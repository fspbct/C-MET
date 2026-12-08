import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import ProjectsListPageView from '@/components/templates/ProjectsListPageView';
import { getProjects } from '@/lib/api';

export default function CompletedProjectsPage({ projects = [] }) {
  const { t } = useTranslation('common');
  return (
    <ProjectsListPageView
      title={t('nav.completedProjects')}
      subtitle="Completed Research & Technology Development Projects"
      description="Successfully delivered R&D projects and pilot demonstrations at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.allProjects'), href: '/projects' },
        { label: t('nav.completedProjects') },
      ]}
      projects={projects}
      headerLinks={[{ label: t('nav.ongoingProjects'), href: '/projects/ongoing' }]}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const projects = await getProjects({ status: 'completed', locale: locale || 'en' });
  return {
    props: {
      projects,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
