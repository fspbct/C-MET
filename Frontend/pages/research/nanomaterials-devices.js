import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ResearchAreaPageView from '@/components/templates/ResearchAreaPageView';
import { getResearchAreaById, getCentres } from '@/lib/api';

export default function NanomaterialsDevicesPage({ area, sensorsArea, centres }) {
  return (
    <ResearchAreaPageView
      area={area}
      extraArea={sensorsArea}
      centres={centres}
      activeHref="/research/nanomaterials-devices"
    />
  );
}

export async function getStaticProps({ locale }) {
  const [area, sensorsArea, centres] = await Promise.all([
    getResearchAreaById('nanomaterials', locale || 'en'),
    getResearchAreaById('sensors-actuators', locale || 'en'),
    getCentres(locale || 'en'),
  ]);
  return {
    props: {
      area,
      sensorsArea,
      centres,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
