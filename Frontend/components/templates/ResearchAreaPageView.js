import React from 'react';
import { useTranslation } from 'next-i18next';
import DetailPageTemplate from '@/components/templates/DetailPageTemplate';
import { getSidebarNav } from '@/lib/navigation';

/**
 * Shared R&D Thrust Area Page View over DetailPageTemplate
 */
export default function ResearchAreaPageView({
  area,
  extraArea,
  centres = [],
  activeHref,
  extraSections = [],
}) {
  const { t, i18n } = useTranslation('common');
  const isHi = i18n.language === 'hi';

  if (!area) return null;

  const sidebarLinks = getSidebarNav('research', activeHref, t).map((item) => ({
    label: item.label,
    href: item.href,
  }));

  const associatedCentres = centres.filter((c) =>
    (area.associatedCentres || []).includes(c.id)
  );
  const primaryCentre = associatedCentres[0] || centres[0];

  const sections = [
    {
      title: isHi ? 'अनुसंधान अवलोकन एवं कार्यक्षेत्र' : 'Research Overview & Scope',
      content: area.detailedDescription,
      bullets: area.keyCapabilities || [],
    },
    ...(extraArea
      ? [
          {
            title: extraArea.title,
            content: extraArea.detailedDescription,
            bullets: extraArea.keyCapabilities || [],
          },
        ]
      : []),
    ...extraSections,
  ];

  const specifications = [
    {
      label: isHi ? 'अनुसंधान क्षेत्र' : 'Thrust Area',
      value: area.shortTitle || area.title,
    },
    {
      label: isHi ? 'संबद्ध प्रयोगशालाएं' : 'Associated Laboratories',
      value:
        associatedCentres.map((c) => c.shortName).join(', ') ||
        (area.associatedCentres || []).join(', '),
    },
    {
      label: isHi ? 'प्रमुख क्षमताएं' : 'Core Capabilities',
      value: `${(area.keyCapabilities || []).length} specialized tracks`,
    },
  ];

  const contactCard = primaryCentre
    ? {
        name: primaryCentre.centreHead,
        role: `${primaryCentre.shortName} — ${primaryCentre.role}`,
        email: primaryCentre.contact?.email,
        phone: primaryCentre.contact?.phones?.[0],
        address: primaryCentre.contact?.address,
      }
    : undefined;

  const relatedLinks = [
    ...associatedCentres.map((c) => ({ label: c.name, href: `/centres/${c.id}` })),
    ...sidebarLinks.filter((l) => l.href !== activeHref),
  ];

  return (
    <DetailPageTemplate
      title={area.title}
      subtitle={t('home.rndTitle')}
      description={area.summary}
      breadcrumbs={[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.research'), href: '/research/integrated-electronic-packages' },
        { label: area.shortTitle || area.title },
      ]}
      badge={t('nav.research')}
      imageUrl={area.imageUrl}
      lead={area.summary}
      sections={sections}
      specifications={specifications}
      contactCard={contactCard}
      relatedLinks={relatedLinks}
    />
  );
}
