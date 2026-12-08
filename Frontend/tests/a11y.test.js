import React from 'react';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ThemeProvider } from '@mui/material/styles';
import { getTheme } from '@/styles/theme';

import AccessibilityBar from '@/components/layout/AccessibilityBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MegaMenu from '@/components/layout/MegaMenu';
import ReadAloudButton from '@/components/ai/ReadAloudButton';
import VoiceInputButton from '@/components/ai/VoiceInputButton';
import CentresPage from '@/pages/centres/index';
import CentreDetailPage from '@/pages/centres/[slug]';

const theme = getTheme('light', 1.0);

const renderWithTheme = (ui) => {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};

describe('Plan 4.2: Automated Accessibility Audit (jest-axe)', () => {
  test('AccessibilityBar has no a11y violations', async () => {
    const { container } = renderWithTheme(<AccessibilityBar />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Header identity region has no a11y violations', async () => {
    const { container } = renderWithTheme(<Header />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('MegaMenu navigation bar has no a11y violations', async () => {
    const { container } = renderWithTheme(<MegaMenu />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Footer landmark region has no a11y violations', async () => {
    const { container } = renderWithTheme(<Footer />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('ReadAloudButton component has no a11y violations', async () => {
    const { container } = renderWithTheme(<ReadAloudButton text="Sample text" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('VoiceInputButton component has no a11y violations', async () => {
    const { container } = renderWithTheme(<VoiceInputButton onResult={jest.fn()} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Centres listing page has no a11y violations', async () => {
    const mockCentres = [
      {
        id: 'pune',
        name: 'HQ cum Pune Laboratory',
        shortName: 'C-MET Pune',
        role: 'Headquarters',
        centreHead: 'Dr. M. V. Kulkarni',
        imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
        overview: 'Overview of Pune laboratory.',
        coreThrustAreas: ['LTCC', 'Sensors'],
        majorFacilities: ['Pilot Plant'],
        contact: {
          address: 'Pune',
          pin: '411008',
          phones: ['123'],
          faxes: ['456'],
          email: 'pune@cmet.gov.in',
        },
      },
    ];

    const { container } = renderWithTheme(<CentresPage centres={mockCentres} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Centre campus detail page has no a11y violations', async () => {
    const mockCentre = {
      id: 'pune',
      name: 'HQ cum Pune Laboratory',
      shortName: 'C-MET Pune',
      role: 'Headquarters & Laboratory',
      centreHead: 'Dr. M. V. Kulkarni',
      imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
      overview: 'Overview of Pune campus.',
      coreThrustAreas: ['Packaging', 'Nanomaterials'],
      majorFacilities: ['HR-XRD', 'LTCC Pilot Plant'],
      contact: {
        address: 'Pune',
        pin: '411008',
        phones: ['123'],
        faxes: ['456'],
        email: 'pune@cmet.gov.in',
      },
    };

    const { container } = renderWithTheme(<CentreDetailPage centre={mockCentre} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
