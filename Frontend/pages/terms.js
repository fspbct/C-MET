import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import PolicyPageView from '@/components/templates/PolicyPageView';
import { getPolicyContent } from '@/lib/api';

export default function TermsPage({ content }) {
  return <PolicyPageView slug="terms" content={content} />;
}

export async function getStaticProps({ locale }) {
  const content = await getPolicyContent('terms', locale || 'en');
  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
