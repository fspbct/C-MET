import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ResearchAreaPageView from '@/components/templates/ResearchAreaPageView';
import { getResearchAreaById, getCentres } from '@/lib/api';

export default function RenewableEnergyPage({ area, centres }) {
  return (
    <ResearchAreaPageView
      area={area}
      centres={centres}
      activeHref="/research/renewable-energy-materials"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [area, centres] = await Promise.all([
    getResearchAreaById('renewable-energy', locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  return {
    props: {
      area,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
