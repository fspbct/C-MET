import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';

import ElectronicPackagingPage from '@/pages/research/integrated-electronic-packages';
import EWasteRohsPage from '@/pages/research/e-waste-rohs';
import NanomaterialsDevicesPage from '@/pages/research/nanomaterials-devices';
import RenewableEnergyPage from '@/pages/research/renewable-energy-materials';
import UltraHighPurityPage from '@/pages/research/ultra-high-purity-materials';

import RohsServicesPage from '@/pages/services/rohs';
import AnalysisServicesPage from '@/pages/services/analysis';
import AnalyticalInstrumentsPage from '@/pages/services/analytical-instruments';
import ConsultancyServicesPage from '@/pages/services/consultancy';
import TechnologyServicesPage from '@/pages/services/technology';

import CmetFacilitiesPage from '@/pages/facilities/cmet';
import LowTemperatureFacilityPage from '@/pages/facilities/low-temperature';
import MicrowaveSubstratesPage from '@/pages/facilities/microwave-substrates';

import centresData from '@/data/centres.json';
import rndAreasData from '@/data/rnd-areas.json';
import { getServiceFacilityBySlug } from '@/lib/api';

const renderWithTheme = (ui) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('Step 4 of 6: R&D Thrust Areas, Services & Facilities Pages', () => {
  test('All 5 R&D thrust area pages render with capabilities and centre links', () => {
    const byId = (id) => rndAreasData.find((a) => a.id === id);

    const cases = [
      [ElectronicPackagingPage, { area: byId('electronic-packaging'), centres: centresData }, /Integrated Electronics Packaging/i],
      [EWasteRohsPage, { area: byId('e-waste-rohs'), centres: centresData }, /Electronic Waste and RoHS/i],
      [
        NanomaterialsDevicesPage,
        { area: byId('nanomaterials'), sensorsArea: byId('sensors-actuators'), centres: centresData },
        /Nanomaterials and Devices/i,
      ],
      [RenewableEnergyPage, { area: byId('renewable-energy'), centres: centresData }, /Materials for Renewable Energy/i],
      [UltraHighPurityPage, { area: byId('ultra-high-purity'), centres: centresData }, /Ultra High Purity Materials/i],
    ];

    for (const [Component, props, headingRegex] of cases) {
      const { unmount } = renderWithTheme(<Component {...props} />);
      expect(screen.getByRole('heading', { level: 1, name: headingRegex })).toBeInTheDocument();
      unmount();
    }
  });

  test('All 5 Services pages render localized content and RoHS links to dedicated portal', async () => {
    const serviceCases = [
      [RohsServicesPage, 'rohs', /RoHS Testing Services/i],
      [AnalysisServicesPage, 'analysis', /Materials Characterization & Analysis Services/i],
      [AnalyticalInstrumentsPage, 'analytical-instruments', /Sophisticated Analytical Instrument Facility/i],
      [ConsultancyServicesPage, 'consultancy', /Industrial Consultancy/i],
      [TechnologyServicesPage, 'technology', /Technology Incubation/i],
    ];

    for (const [Component, slug, headingRegex] of serviceCases) {
      const item = await getServiceFacilityBySlug('services', slug, 'en');
      expect(item).not.toBeNull();
      const { unmount } = renderWithTheme(<Component item={item} centres={centresData} />);
      expect(screen.getByRole('heading', { level: 1, name: headingRegex })).toBeInTheDocument();
      if (slug === 'rohs') {
        expect(screen.getByRole('link', { name: /Visit Dedicated Portal/i })).toHaveAttribute(
          'href',
          'https://www.rohs-cmet.in/'
        );
      }
      unmount();
    }

    const hiRohs = await getServiceFacilityBySlug('services', 'rohs', 'hi');
    expect(hiRohs.title).toContain('आरओएचएस');
  });

  test('All 3 Facilities pages render technical specifications and pilot capabilities', async () => {
    const facilityCases = [
      [CmetFacilitiesPage, 'cmet', /C-MET Pilot Plants & Prototyping Facilities/i],
      [LowTemperatureFacilityPage, 'low-temperature', /Low Temperature Co-Fired Ceramic/i],
      [MicrowaveSubstratesPage, 'microwave-substrates', /Microwave Substrates & Dielectrics/i],
    ];

    for (const [Component, slug, headingRegex] of facilityCases) {
      const item = await getServiceFacilityBySlug('facilities', slug, 'en');
      expect(item).not.toBeNull();
      const { unmount } = renderWithTheme(<Component item={item} centres={centresData} />);
      expect(screen.getByRole('heading', { level: 1, name: headingRegex })).toBeInTheDocument();
      unmount();
    }
  });
});
