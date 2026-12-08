import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getCitizenCharterContent } from '@/lib/api';

export default function CitizenCharterPage({ content = {} }) {
  const { t } = useTranslation('common');

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.about'), href: '/about' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter' },
  ];

  const sidebarNav = [
    { label: t('nav.aboutOverview'), href: '/about' },
    { label: t('nav.visionMission'), href: '/about/vision-mission' },
    { label: t('nav.organizationChart'), href: '/about/organization' },
    { label: t('nav.staff'), href: '/about/staff' },
    { label: t('nav.citizenCharter'), href: '/about/citizen-charter', active: true },
    { label: t('nav.generalInfo'), href: '/about/general-information' },
    { label: t('nav.poshAct'), href: '/about/posh-act' },
    { label: t('nav.publicGrievances'), href: '/about/public-grievances' },
    { label: t('nav.websiteCertification'), href: '/about/website-certification' },
  ];

  return (
    <StaticContentTemplate
      title={content.title || t('nav.citizenCharter')}
      subtitle={content.subtitle}
      description="Client’s/Citizen Charter (CCC) of Centre for Materials for Electronics Technology (C-MET)"
      breadcrumbs={breadcrumbs}
      lead={content.lead}
      sections={content.sections || []}
      sidebarNav={sidebarNav}
      attachments={content.attachments || []}
      lastUpdated={content.lastUpdated}
    />
  );
}

export async function getStaticProps({ locale }) {
  const content = await getCitizenCharterContent();

  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}

