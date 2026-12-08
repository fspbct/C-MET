import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ServiceFacilityPageView from '@/components/templates/ServiceFacilityPageView';
import { getServiceFacilityBySlug, getCentres } from '@/lib/api';

export default function MicrowaveSubstratesPage({ item, centres }) {
  return (
    <ServiceFacilityPageView
      group="facilities"
      item={item}
      centres={centres}
      activeHref="/facilities/microwave-substrates"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [item, centres] = await Promise.all([
    getServiceFacilityBySlug('facilities', 'microwave-substrates', locale || 'en'),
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
