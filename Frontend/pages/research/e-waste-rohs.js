import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ResearchAreaPageView from '@/components/templates/ResearchAreaPageView';
import { getResearchAreaById, getCentres } from '@/lib/api';

export default function EWasteRohsPage({ area, centres }) {
  const coeSections = [
    {
      title: 'Centre of Excellence (CoE) in E-Waste Management — Hyderabad',
      content:
        'Established jointly with the Ministry of Electronics and Information Technology (MeitY) and Government of Telangana at C-MET Hyderabad, the CoE builds a self-sustaining circular-economy ecosystem for recycling Printed Circuit Boards (PCBs), spent Li-ion batteries, and end-of-life solar photovoltaic panels.',
      bullets: [
        'Indigenous hydrometallurgical & pyrometallurgical recovery of Au, Ag, Pd, Cu, Li, Co',
        'Pilot-scale demonstration lines for industry licensing and startup incubation',
        'NABL-accredited RoHS compliance screening facility (IEC 62321)',
      ],
    },
  ];

  return (
    <ResearchAreaPageView
      area={area}
      centres={centres}
      activeHref="/research/e-waste-rohs"
      extraSections={coeSections}
    />
  );
}

export async function getStaticProps({ locale }) {
  const [area, centres] = await Promise.all([
    getResearchAreaById('e-waste-rohs', locale || 'en'),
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
