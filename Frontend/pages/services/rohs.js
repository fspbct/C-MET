import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ServiceFacilityPageView from '@/components/templates/ServiceFacilityPageView';
import { getServiceFacilityBySlug, getCentres } from '@/lib/api';

export default function RohsServicesPage({ item, centres }) {
  return (
    <ServiceFacilityPageView
      group="services"
      item={item}
      centres={centres}
      activeHref="/services/rohs"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [item, centres] = await Promise.all([
    getServiceFacilityBySlug('services', 'rohs', locale || 'en'),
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
