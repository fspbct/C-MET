import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';

import RtiPage from '@/pages/about/rti';
import ContactPage from '@/pages/contact';
import PoliciesPage from '@/pages/policies';
import PrivacyPolicyPage from '@/pages/privacy-policy';
import TermsPage from '@/pages/terms';
import DisclaimerPage from '@/pages/disclaimer';
import AccessibilityPage from '@/pages/accessibility';
import HelpPage from '@/pages/help';
import SitemapPage from '@/pages/sitemap';

import CentresAlias from '@/pages/about/centres';
import OrgChartAlias from '@/pages/about/organisation-chart';
import PoshAlias from '@/pages/about/posh';
import GrievanceAlias from '@/pages/about/public-grievance';
import ManpowerAlias from '@/pages/about/manpower';

import centresData from '@/data/centres.json';
import generalInfoData from '@/data/general-info.json';
import footerData from '@/data/footer-links.json';
import policiesData from '@/data/policies.json';
import { localizeValue } from '@/lib/api/client';

const renderWithTheme = (ui) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('Remaining Step 1: About Aliases, RTI, Contact & GIGW Policy Pages', () => {
  test('About canonical alias pages re-export valid Next.js page components', () => {
    expect(typeof CentresAlias).toBe('function');
    expect(typeof OrgChartAlias).toBe('function');
    expect(typeof PoshAlias).toBe('function');
    expect(typeof GrievanceAlias).toBe('function');
    expect(typeof ManpowerAlias).toBe('function');
  });

  test('/about/rti renders Section 4(1)(b) disclosures, RTI Online CTA, and nodal authorities', () => {
    renderWithTheme(<RtiPage centres={centresData} generalInfo={generalInfoData} />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Right to Information \(RTI\)/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /File RTI Application Online/i })).toHaveAttribute(
      'href',
      'https://rtionline.gov.in/'
    );
    expect(screen.getAllByText(/Dr\.S\.B\.RANE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Dr\. M\. V\. Kulkarni/i).length).toBeGreaterThan(0);
  });

  test('/contact renders all 3 lab cards and validates/submits inquiry form', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, ticketId: 'CMET-INQ-123456' }),
    });

    renderWithTheme(<ContactPage centres={centresData} footerData={footerData} />);

    expect(screen.getByRole('heading', { level: 1, name: /Contact Us/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /HQ cum Pune Laboratory/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Hyderabad Laboratory/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Thrissur Laboratory/i })).toBeInTheDocument();

    // Validation error when submitting empty form
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));
    expect(await screen.findByText(/Please complete all required fields/i)).toBeInTheDocument();

    // Fill and submit valid form
    fireEvent.change(document.getElementById('contact-name'), { target: { value: 'Anita Sharma' } });
    fireEvent.change(document.getElementById('contact-email'), { target: { value: 'anita@example.org' } });
    fireEvent.change(document.getElementById('contact-subject'), { target: { value: 'RoHS Testing Quote' } });
    fireEvent.change(document.getElementById('contact-message'), {
      target: { value: 'Requesting tariff details for PCB lead screening.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/CMET-INQ-123456/i)).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({ method: 'POST' })
    );
  });

  test('GIGW policy and utility pages render localized titles and sections', () => {
    const cases = [
      [PoliciesPage, 'policies'],
      [PrivacyPolicyPage, 'privacy-policy'],
      [TermsPage, 'terms'],
      [DisclaimerPage, 'disclaimer'],
      [AccessibilityPage, 'accessibility'],
      [HelpPage, 'help'],
    ];

    for (const [Component, key] of cases) {
      const content = localizeValue(policiesData[key], 'en');
      const { unmount } = renderWithTheme(<Component content={content} />);
      expect(
        screen.getByRole('heading', { level: 1, name: new RegExp(content.title, 'i') })
      ).toBeInTheDocument();
      unmount();
    }
  });

  test('/sitemap renders navigation sections dynamically', () => {
    renderWithTheme(<SitemapPage />);
    expect(screen.getByRole('heading', { level: 1, name: /^Sitemap$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/About Us/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Website Policies/i).length).toBeGreaterThan(0);
  });
});
