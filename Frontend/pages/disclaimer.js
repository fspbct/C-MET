import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import PolicyPageView from '@/components/templates/PolicyPageView';
import { getPolicyContent } from '@/lib/api';

export default function DisclaimerPage({ content }) {
  return <PolicyPageView slug="disclaimer" content={content} />;
}

export async function getStaticProps({ locale }) {
  const content = await getPolicyContent('disclaimer', locale || 'en');
  return {
    props: {
      content,
      ...(await serverSideTranslations(locale || 'en', ['common'])),
    },
    revalidate: 60,
  };
}
