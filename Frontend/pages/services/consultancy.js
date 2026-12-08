import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ServiceFacilityPageView from '@/components/templates/ServiceFacilityPageView';
import { getServiceFacilityBySlug, getCentres } from '@/lib/api';

export default function ConsultancyServicesPage({ item, centres }) {
  return (
    <ServiceFacilityPageView
      group="services"
      item={item}
      centres={centres}
      activeHref="/services/consultancy"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [item, centres] = await Promise.all([
    getServiceFacilityBySlug('services', 'consultancy', locale || 'en'),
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
