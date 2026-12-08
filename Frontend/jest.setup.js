import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import enTranslations from './public/locales/en/common.json';

expect.extend(toHaveNoViolations);

// Helper to look up nested translation keys
function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter() {
    return {
      route: '/',
      pathname: '/',
      asPath: '/',
      query: {},
      locale: 'en',
      locales: ['en', 'hi'],
      defaultLocale: 'en',
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    };
  },
}));

// Mock next-i18next with actual English translations
jest.mock('next-i18next', () => ({
  useTranslation: () => ({
    t: (key) => getNestedValue(enTranslations, key) || key,
    i18n: {
      language: 'en',
      changeLanguage: jest.fn(),
    },
  }),
  appWithTranslation: (Component) => Component,
}));

// Mock dynamic ChatWidget for unit testing
jest.mock('@/components/ai/ChatWidget', () => {
  return function MockChatWidget() {
    return <div data-testid="chat-widget" />;
  };
});
