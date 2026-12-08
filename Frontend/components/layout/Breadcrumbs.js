import React from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import BreadcrumbsMui from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

/**
 * Accessible Breadcrumb navigation
 * @param {{ items?: Array<{ label: string, href?: string }> }} props
 */
export default function Breadcrumbs({ items = [] }) {
  const { t } = useTranslation('common');
  const router = useRouter();

  // If custom items not supplied, derive from current pathname
  const breadcrumbItems = React.useMemo(() => {
    if (items && items.length > 0) return items;

    const pathWithoutQuery = router.asPath.split('?')[0];
    const pathSegments = pathWithoutQuery.split('/').filter(Boolean);

    // Filter out locale segment if present (e.g. 'en' or 'hi')
    const cleanSegments = pathSegments.filter((seg) => seg !== 'en' && seg !== 'hi');

    return cleanSegments.map((segment, index) => {
      const href = '/' + cleanSegments.slice(0, index + 1).join('/');
      const formattedTitle = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
      return {
        label: formattedTitle,
        href: index === cleanSegments.length - 1 ? undefined : href,
      };
    });
  }, [items, router.asPath]);

  if (router.pathname === '/') {
    return null; // Do not show breadcrumbs on homepage
  }

  return (
    <BreadcrumbsMui
      separator={<NavigateNextIcon fontSize="small" sx={{ color: 'text.muted' }} />}
      aria-label="breadcrumb"
      sx={{ py: 1.5, fontSize: '0.85rem' }}
    >
      <NextLink href="/" passHref legacyBehavior>
        <Link
          underline="hover"
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'primary.main',
            cursor: 'pointer',
          }}
        >
          <HomeIcon sx={{ mr: 0.5, fontSize: '1.1rem' }} />
          {t('nav.home')}
        </Link>
      </NextLink>

      {breadcrumbItems.map((item, idx) => {
        const isLast = idx === breadcrumbItems.length - 1 || !item.href;
        if (isLast) {
          return (
            <Typography key={item.label} color="text.primary" sx={{ fontWeight: 600 }}>
              {item.label}
            </Typography>
          );
        }

        return (
          <NextLink key={item.href} href={item.href} passHref legacyBehavior>
            <Link underline="hover" color="inherit" sx={{ cursor: 'pointer' }}>
              {item.label}
            </Link>
          </NextLink>
        );
      })}
    </BreadcrumbsMui>
  );
}
