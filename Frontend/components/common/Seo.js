import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

/**
 * Shared Government SEO Component
 * Supports OpenGraph, Twitter Cards, Canonical URLs, Multilingual Hreflang,
 * and JSON-LD Structured Data (GovernmentOrganization + BreadcrumbList).
 * @param {{
 *   title?: string,
 *   description?: string,
 *   canonical?: string,
 *   ogImage?: string,
 *   ogType?: string,
 *   breadcrumbs?: Array<{ name: string, url: string }>,
 *   jsonLd?: object
 * }} props
 */
export default function Seo({
  title,
  description,
  canonical,
  ogImage = 'https://cmet.gov.in/sites/default/files/cmetlogo-small1_1.png',
  ogType = 'website',
  breadcrumbs,
  jsonLd,
}) {
  const router = useRouter();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cmet.gov.in';

  const defaultTitle =
    'Centre for Materials for Electronics Technology (C-MET) | MeitY, Govt. of India';
  const fullTitle = title ? `${title} | C-MET` : defaultTitle;

  const defaultDescription =
    'Centre for Materials for Electronics Technology (C-MET) is a premier R&D institute under Ministry of Electronics and Information Technology (MeitY), Government of India with laboratories at Pune, Hyderabad, and Thrissur.';
  const metaDescription = description || defaultDescription;

  const currentPath = router.asPath.split('?')[0];
  const canonicalUrl = canonical || `${siteUrl}${currentPath}`;

  // Organization Schema
  const defaultOrgSchema = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: 'Centre for Materials for Electronics Technology (C-MET)',
    alternateName: 'C-MET',
    url: siteUrl,
    logo: `${siteUrl}/sites/default/files/cmetlogo-small1_1.png`,
    description: defaultDescription,
    parentOrganization: {
      '@type': 'GovernmentOrganization',
      name: 'Ministry of Electronics and Information Technology (MeitY), Government of India',
      url: 'https://meity.gov.in',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Panchawati, Off Pashan Road',
      addressLocality: 'Pune',
      addressRegion: 'Maharashtra',
      postalCode: '411008',
      addressCountry: 'IN',
    },
  };

  // Optional BreadcrumbList Schema
  let breadcrumbSchema = null;
  if (breadcrumbs && breadcrumbs.length > 0) {
    breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url.startsWith('http') ? crumb.url : `${siteUrl}${crumb.url}`,
      })),
    };
  }

  const structuredDataList = [jsonLd || defaultOrgSchema, breadcrumbSchema].filter(Boolean);

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Multilingual Alternate Hreflang Links */}
      <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
      <link rel="alternate" hrefLang="hi" href={`${siteUrl}/hi${currentPath}`} />
      <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

      {/* Open Graph Metadata */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="C-MET, MeitY, Govt. of India" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data */}
      {structuredDataList.map((data, index) => (
        <script
          key={`ld-json-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
    </Head>
  );
}
