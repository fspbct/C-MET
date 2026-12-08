import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import ProjectsListPageView from '@/components/templates/ProjectsListPageView';
import { getProjects } from '@/lib/api';

export default function AllProjectsPage({ projects = [] }) {
  const { t } = useTranslation('common');
  return (
    <ProjectsListPageView
      title={t('nav.allProjects')}
      subtitle="Sponsored, Grant-in-Aid & Institutional R&D Projects Portfolio"
      description="Complete portfolio of ongoing and completed sponsored R&D projects at C-MET."
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.allProjects') },
      ]}
      projects={projects}
      showStatusFilter
      headerLinks={[
        { label: t('nav.ongoingProjects'), href: '/projects/ongoing' },
        { label: t('nav.completedProjects'), href: '/projects/completed' },
      ]}
    />
  );
}

export async function getServerSideProps({ locale }) {
  const projects = await getProjects({ locale: locale || 'en' });
  return {
    props: {
      projects,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
  };
}
