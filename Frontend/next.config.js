const { i18n } = require('./next-i18next.config');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  i18n,
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cmet.gov.in',
      },
      {
        protocol: 'http',
        hostname: 'cmet.gov.in',
      },
    ],
  },
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
      };
    }
    return config;
  },
  async redirects() {
    return [
      { source: '/careers', destination: '/jobs', permanent: false },
      { source: '/careers/internships', destination: '/jobs/internships', permanent: false },
      { source: '/careers/selected', destination: '/jobs/selected', permanent: false },
      { source: '/careers/archive', destination: '/archive/jobs', permanent: false },
      { source: '/archival/jobs', destination: '/archive/jobs', permanent: false },
      { source: '/archival/tenders', destination: '/archive/tenders', permanent: false },
      { source: '/tenders/archive', destination: '/archive/tenders', permanent: false },
      { source: '/notices/archive', destination: '/archive/circulars', permanent: false },
      { source: '/notices/urgent', destination: '/archive/circulars', permanent: false },
      { source: '/eoi', destination: '/expression-of-interest', permanent: false },
      { source: '/technologies', destination: '/expression-of-interest', permanent: false },
      { source: '/patents', destination: '/publications', permanent: false },
      { source: '/annual-reports', destination: '/publications', permanent: false },
      { source: '/rti', destination: '/about/rti', permanent: false },
      { source: '/terms-conditions', destination: '/terms', permanent: false },
      { source: '/research', destination: '/research/integrated-electronic-packages', permanent: false },
      { source: '/research/electronic-packaging', destination: '/research/integrated-electronic-packages', permanent: false },
      { source: '/research/nanomaterials', destination: '/research/nanomaterials-devices', permanent: false },
      { source: '/research/renewable-energy', destination: '/research/renewable-energy-materials', permanent: false },
      { source: '/research/ultra-high-purity', destination: '/research/ultra-high-purity-materials', permanent: false },
      { source: '/research/sensors-actuators', destination: '/research/nanomaterials-devices', permanent: false },
      { source: '/research/collaborations', destination: '/projects', permanent: false },
      { source: '/services', destination: '/services/rohs', permanent: false },
      { source: '/services/saif', destination: '/services/analytical-instruments', permanent: false },
      { source: '/facilities', destination: '/facilities/cmet', permanent: false },
      { source: '/facilities/cmet-facilities', destination: '/facilities/cmet', permanent: false },
      { source: '/facilities/ltcc', destination: '/facilities/low-temperature', permanent: false },
      { source: '/facilities/coe-ewaste', destination: '/research/e-waste-rohs', permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:locale(en|hi)/uploads/:path*',
          destination: '/api/uploads/:path*',
          locale: false,
        },
        {
          source: '/uploads/:path*',
          destination: '/api/uploads/:path*',
          locale: false,
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://cmet.gov.in http://cmet.gov.in",
              "font-src 'self' https://fonts.gstatic.com data:",
              "connect-src 'self' https://generativelanguage.googleapis.com https://api.groq.com https://openrouter.ai",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
