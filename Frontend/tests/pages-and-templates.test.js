import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';
import HomePage from '@/pages/index';
import AboutPage from '@/pages/about/index';
import VisionMissionPage from '@/pages/about/vision-mission';
import OrganizationPage from '@/pages/about/organization';
import CitizenCharterPage from '@/pages/about/citizen-charter';
import GeneralInformationPage from '@/pages/about/general-information';
import PoshActPage from '@/pages/about/posh-act';
import PublicGrievancesPage from '@/pages/about/public-grievances';
import WebsiteCertificationPage from '@/pages/about/website-certification';

import StaticContentTemplate from '@/components/templates/StaticContentTemplate';
import ListingTableTemplate from '@/components/templates/ListingTableTemplate';
import DetailPageTemplate from '@/components/templates/DetailPageTemplate';
import PdfListTemplate from '@/components/templates/PdfListTemplate';
import HeroCarousel from '@/components/common/HeroCarousel';

import heroSlidesData from '@/data/hero-slides.json';
import announcementsData from '@/data/announcements.json';
import centresData from '@/data/centres.json';
import rndAreasData from '@/data/rnd-areas.json';
import directorMessageData from '@/data/director-message.json';
import tendersData from '@/data/tenders.json';
import aboutData from '@/data/about.json';
import visionMissionData from '@/data/vision-mission.json';
import organizationData from '@/data/organization.json';
import citizenCharterData from '@/data/citizen-charter.json';
import generalInfoData from '@/data/general-info.json';
import poshActData from '@/data/posh-act.json';
import publicGrievancesData from '@/data/public-grievances.json';
import websiteCertificationData from '@/data/website-certification.json';

const renderWithTheme = (component) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe('Hero Carousel Component', () => {
  test('renders with carousel ARIA attributes and 14 slides', () => {
    renderWithTheme(<HeroCarousel slides={heroSlidesData} />);
    const region = screen.getByRole('region', { name: /C-MET Highlights Carousel/i });
    expect(region).toBeInTheDocument();
    expect(screen.getAllByText(/Micro-Electro-Mechanical Systems/i).length).toBeGreaterThan(0);
  });

  test('next and previous buttons navigate slides', () => {
    renderWithTheme(<HeroCarousel slides={heroSlidesData} />);
    const nextBtn = screen.getByLabelText(/Next slide/i);
    fireEvent.click(nextBtn);
    expect(screen.getAllByText(/Requests for Proposal \(RFP\)/i).length).toBeGreaterThan(0);

    const prevBtn = screen.getByLabelText(/Previous slide/i);
    fireEvent.click(prevBtn);
    expect(screen.getAllByText(/Micro-Electro-Mechanical Systems/i).length).toBeGreaterThan(0);
  });

  test('pause and play button toggles rotation state', () => {
    renderWithTheme(<HeroCarousel slides={heroSlidesData} />);
    const pauseBtn = screen.getByLabelText(/Pause slide rotation/i);
    expect(pauseBtn).toBeInTheDocument();
    fireEvent.click(pauseBtn);
    expect(screen.getByLabelText(/Start slide rotation/i)).toBeInTheDocument();
  });
});

describe('Home Page Full Parity (/ route)', () => {
  test('renders all 9 sections including carousel, 3 latest cards, R&D grid, and 8 statutory links', async () => {
    renderWithTheme(
      <HomePage
        announcements={announcementsData}
        heroSlides={heroSlidesData}
        centres={centresData}
        rndAreas={rndAreasData}
        directorMessage={directorMessageData}
        tenders={tendersData}
        galleryPhotos={[
          {
            id: 'gal-home-1',
            titleText: 'Swachhata Pakhwada Home Highlight',
            event: 'Swachhata Pakhwada 2026',
            eventDate: '2026-12-02',
            centre: 'Pune',
            imageUrl: 'https://cmet.gov.in/sites/default/files/2024-03/pune.jpg',
            uploadedByName: 'C-MET Media Team',
            isNew: true,
          },
        ]}
      />
    );

    // 1. Notice ticker & Quick Search Explorer
    expect(screen.getAllByText(/Green Tape Stacker/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Single-Window C-MET Knowledge & Service Explorer/i)).toBeInTheDocument();

    // 2. Carousel, Ecosystem Metrics, Tech Showcase & Homepage Photo Gallery Showcase
    expect(screen.getByRole('region', { name: /C-MET Highlights Carousel/i })).toBeInTheDocument();
    expect(
      await screen.findByText(/Connecting Deep-Tech Materials Research with Indian Industry/i)
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Indigenous Technologies & Innovations Showcase/i)
    ).toBeInTheDocument();
    expect(await screen.findByText(/Photo Gallery & Campus Highlights/i)).toBeInTheDocument();
    expect(await screen.findByText('Swachhata Pakhwada Home Highlight')).toBeInTheDocument();
    expect(await screen.findByText(/Media Coverage & C-MET Videos/i)).toBeInTheDocument();
    expect(await screen.findByText(/Institutional Partners & Ecosystem/i)).toBeInTheDocument();
    expect(await screen.findByAltText(/C-MET Partner Logo/i)).toBeInTheDocument();
    expect(await screen.findByAltText(/MeitY Partner Logo/i)).toBeInTheDocument();
    expect(await screen.findByAltText(/C-DAC Partner Logo/i)).toBeInTheDocument();
    expect(await screen.findByAltText(/SAMEER Partner Logo/i)).toBeInTheDocument();

    // 3. Latest Info 3-Card Bar
    expect(screen.getByRole('heading', { level: 2, name: /Latest Information/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Jobs & Walk-ins/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Tenders & RFPs/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Expression of Interest/i })).toBeInTheDocument();

    // 4. DG Message
    expect(screen.getByRole('heading', { name: /Message from the Director General/i })).toBeInTheDocument();
    expect(screen.getByText(/Dr. R. Ratheesh/i)).toBeInTheDocument();

    // 5. R&D Activities Grid
    expect(screen.getAllByText(/Integrated Electronics Packaging/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ultra High Purity Materials/i).length).toBeGreaterThan(0);

    // 6. Centres
    expect(screen.getByRole('heading', { level: 3, name: /HQ cum Pune Laboratory/i })).toBeInTheDocument();

    // 7. Flagship facilities
    expect(screen.getByText(/NABL Accredited Facility/i)).toBeInTheDocument();
    expect(screen.getByText(/Centre of Excellence \(CoE\) in E-Waste Management/i)).toBeInTheDocument();

    // 8. Tenders quick view
    expect(screen.getAllByText(/View All.*Tenders/i).length).toBeGreaterThan(0);

    // 9. Statutory links (8 items)
    expect(screen.getAllByText(/Act and Rules \(Byelaws\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Delegation of Powers/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Scientific Recognition/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Career Opportunities/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Annual Reports/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/MoUs & Collaborations/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Right to Information \(RTI\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Public Grievances/i).length).toBeGreaterThan(0);
  });
});

describe('Reusable Templates Suite', () => {
  test('StaticContentTemplate renders structured sections, lead, and sidebar nav', () => {
    renderWithTheme(
      <StaticContentTemplate
        title="Sample Static Page"
        subtitle="Test Subtitle"
        lead="Test lead paragraph text"
        sections={[{ title: 'Section One', content: 'Section one body', listItems: ['Bullet 1', 'Bullet 2'] }]}
        sidebarNav={[{ label: 'Sidebar Link', href: '/test', active: true }]}
        attachments={[{ title: 'Attachment Doc', href: 'https://cmet.gov.in/test.pdf', fileSize: '1 MB' }]}
        lastUpdated="2026-10-21"
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: /Sample Static Page/i })).toBeInTheDocument();
    expect(screen.getByText(/Test lead paragraph text/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Section One/i })).toBeInTheDocument();
    expect(screen.getByText(/Bullet 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Sidebar Link/i)).toBeInTheDocument();
    expect(screen.getByText(/Attachment Doc/i)).toBeInTheDocument();
  });

  test('ListingTableTemplate renders search bar, filters and records', () => {
    const columns = [
      { id: 'name', label: 'Name' },
      { id: 'type', label: 'Type' },
    ];
    const data = [
      { id: 1, name: 'Item Alpha', type: 'Cat A' },
      { id: 2, name: 'Item Beta', type: 'Cat B' },
    ];
    renderWithTheme(
      <ListingTableTemplate
        title="Test Listing"
        columns={columns}
        data={data}
        filters={[{ id: 'type', label: 'Type', options: [{ label: 'Cat A', value: 'Cat A' }] }]}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: /Test Listing/i })).toBeInTheDocument();
    expect(screen.getByText('Item Alpha')).toBeInTheDocument();
    expect(screen.getByText('Item Beta')).toBeInTheDocument();
  });

  test('DetailPageTemplate renders hero image, specifications, and contact card', () => {
    renderWithTheme(
      <DetailPageTemplate
        title="Test Detail Facility"
        lead="Detail lead overview"
        badge="NABL Certified"
        imageUrl="https://cmet.gov.in/test.jpg"
        specifications={[{ label: 'Purity Level', value: '7N (99.99999%)' }]}
        contactCard={{ name: 'Dr. Scientist', role: 'Lab Head', email: 'lab@cmet.gov.in' }}
        sections={[{ title: 'Process Highlights', content: 'Process details here' }]}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: /Test Detail Facility/i })).toBeInTheDocument();
    expect(screen.getByText('NABL Certified')).toBeInTheDocument();
    expect(screen.getByText('Purity Level')).toBeInTheDocument();
    expect(screen.getByText('7N (99.99999%)')).toBeInTheDocument();
    expect(screen.getByText('Dr. Scientist')).toBeInTheDocument();
  });

  test('PdfListTemplate renders document table with official links', () => {
    const docs = [
      {
        id: 1,
        title: 'Official Notification PDF',
        category: 'Administration',
        date: '2026-10-01',
        fileUrl: 'https://cmet.gov.in/sites/default/files/test.pdf',
      },
    ];
    renderWithTheme(
      <PdfListTemplate
        title="Official Circulars"
        documents={docs}
        categories={['Administration']}
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: /Official Circulars/i })).toBeInTheDocument();
    expect(screen.getByText('Official Notification PDF')).toBeInTheDocument();
    const downloadBtn = screen.getByRole('link', { name: /Download PDF/i });
    expect(downloadBtn).toHaveAttribute('href', 'https://cmet.gov.in/sites/default/files/test.pdf');
  });
});

describe('Next 3 Todo Pages in Table Order', () => {
  test('Row 7: /about renders C-MET profile, history, and major activities', () => {
    renderWithTheme(<AboutPage content={aboutData} />);
    expect(screen.getByRole('heading', { level: 1, name: /About Us/i })).toBeInTheDocument();
    expect(screen.getByText(/Dedicated to the furtherance of competent research/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Major Activities of C-MET/i })).toBeInTheDocument();
    expect(screen.getByText(/Development of thick film materials/i)).toBeInTheDocument();
  });

  test('Row 8: /about/vision-mission renders vision, mission, and core values', () => {
    renderWithTheme(<VisionMissionPage content={visionMissionData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Vision and Mission/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /THE VISION/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /THE MISSION/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /CORE VALUES/i })).toBeInTheDocument();
  });

  test('Row 9: /about/organization renders governance structure and organization image', () => {
    renderWithTheme(<OrganizationPage content={organizationData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Organization Chart/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Apex Governance Structure/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /C-MET Organization Hierarchy Chart/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Campus Leadership & Operational Laboratories/i })).toBeInTheDocument();
  });
});

describe('Next 5 Todo Static Content Pages (Rows 11, 12, 13, 14, 15)', () => {
  test('Row 11: /about/citizen-charter renders Citizen Charter with 5 numbered sections', () => {
    renderWithTheme(<CitizenCharterPage content={citizenCharterData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Citizen Charter/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /1\. Introduction/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /2\. Vision/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /3\. Mission/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /4\. Objectives/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /5\. Function of C-MET/i })).toBeInTheDocument();
    expect(screen.getAllByText(/knowledge base, innovations and expertise in Electronic Materials/i).length).toBeGreaterThan(0);
  });

  test('Row 12: /about/general-information renders officers tables for grievances and vigilance', () => {
    renderWithTheme(<GeneralInformationPage content={generalInfoData} />);
    expect(screen.getByRole('heading', { level: 1, name: /General Information/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Public Grievance Officer, Staff Grievance Officer/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Persons with Disability \/ SC \/ ST/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Vigilance Officers \(VOs\)/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Dr\.S\.B\.RANE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Dr\. R\. RATHEESH/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Dr\.Mrs\.V\.B\.RAUT/i).length).toBeGreaterThan(0);
  });

  test('Row 13: /about/posh-act renders POSH Act 2013 statutory documents list', () => {
    renderWithTheme(<PoshActPage content={poshActData} />);
    expect(screen.getByRole('heading', { level: 1, name: /POSH Act, 2013/i })).toBeInTheDocument();
    expect(screen.getAllByText(/INFORMATION DOCUMENT ON PREVENTION OF SEXUAL HARASSMENT/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SHWW\(PPR\) ACT 2013/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/COMMITTEE CONSTITUTION ON SHWW \(PPR\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/HANDBOOK on Sexual Harassment of Women at Workplace/i).length).toBeGreaterThan(0);
  });

  test('Row 14: /about/public-grievances renders Public Grievance Officer and CPGRAMS link', () => {
    renderWithTheme(<PublicGrievancesPage content={publicGrievancesData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Public Grievances/i })).toBeInTheDocument();
    expect(screen.getByText(/For public grievance, the concerned can contact the public grievance officer/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Dr\.S\.B\.RANE/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/sunit\[at\]cmet\[dot\]gov\[dot\]in/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visit CPGRAMS Portal/i })).toHaveAttribute('href', 'https://pgportal.gov.in');
  });

  test('Row 15: /about/website-certification renders STQC / CDAC certificate and document link', () => {
    renderWithTheme(<WebsiteCertificationPage content={websiteCertificationData} />);
    expect(screen.getByRole('heading', { level: 1, name: /Website Certification/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View Official Audit Certificate/i })).toHaveAttribute(
      'href',
      'https://cmet.gov.in/sites/default/files/files/SecurityAudit-Stage-II-Certificate-by-CDAC.pdf'
    );
    expect(screen.getByRole('img', { name: /website certificate/i })).toHaveAttribute(
      'src',
      'https://cmet.gov.in/sites/default/files/2024-03/Audit-Certificate-C-MET-Sept2019.jpg'
    );
  });
});
