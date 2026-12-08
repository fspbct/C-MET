import React from 'react';
import { useTranslation } from 'next-i18next';
import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import { getFooterCollections } from '@/lib/navigation';

/**
 * Shared GIGW Policy & Utility Page wrapper over StaticContentTemplate
 */
export default function PolicyPageView({ slug, content = {} }) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language || 'en';
  const footerCols = getFooterCollections(t, locale);

  const sidebarNav = footerCols.policies
    .filter((item) => !item.href.includes('#'))
    .map((item) => ({
      label: item.title,
      href: item.href,
      active: item.href === `/${slug}`,
    }));

  const breadcrumbs = [
    { label: t('nav.home'), href: '/' },
    { label: content.title || slug },
  ];

  return (
    <StaticContentTemplate
      title={content.title || ''}
      subtitle={content.subtitle || ''}
      description={content.lead || content.subtitle || content.title}
      breadcrumbs={breadcrumbs}
      lead={content.lead}
      sections={content.sections || []}
      sidebarNav={sidebarNav}
      lastUpdated={content.lastUpdated}
    />
  );
}
