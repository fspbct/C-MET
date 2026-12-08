import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ServiceFacilityPageView from '@/components/templates/ServiceFacilityPageView';
import { getServiceFacilityBySlug, getCentres } from '@/lib/api';

export default function AnalysisServicesPage({ item, centres }) {
  return (
    <ServiceFacilityPageView
      group="services"
      item={item}
      centres={centres}
      activeHref="/services/analysis"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [item, centres] = await Promise.all([
    getServiceFacilityBySlug('services', 'analysis', locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  return {
    props: {
      item,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
