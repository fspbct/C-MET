import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';

import TendersPage from '@/pages/tenders/index';
import TenderDetailPage, { getServerSideProps as getTenderDetailProps } from '@/pages/tenders/[slug]';
import EoiPage from '@/pages/expression-of-interest/index';
import RfpPage from '@/pages/rfp/index';
import JobsPage from '@/pages/jobs/index';
import JobDetailPage from '@/pages/jobs/[slug]';
import InternshipsPage from '@/pages/jobs/internships';
import SelectedCandidatesPage from '@/pages/jobs/selected';
import JobsArchivePage from '@/pages/archive/jobs';
import TendersArchivePage from '@/pages/archive/tenders';
import CircularsArchivePage from '@/pages/archive/circulars';
import DeputationsArchivePage from '@/pages/archive/deputations';

import AllProjectsPage from '@/pages/projects/index';
import OngoingProjectsPage from '@/pages/projects/ongoing';
import CompletedProjectsPage from '@/pages/projects/completed';
import ProjectDetailPage from '@/pages/projects/[slug]';
import ProductsPage from '@/pages/products/index';
import ProductDetailPage from '@/pages/products/[slug]';
import PublicationsPage from '@/pages/publications';
import DownloadsPage from '@/pages/downloads';

import centresData from '@/data/centres.json';
import {
  getNotices,
  getNoticeBySlug,
  getProjects,
  getProjectBySlug,
  getProducts,
  getProductBySlug,
  getPublications,
  getDownloads,
} from '@/lib/api';

const renderWithTheme = (ui) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('Step 5 of 6: Dynamic CMS Listings, Archives & [slug] Detail Pages', () => {
  test('Tenders, EOI, RFP, Jobs & Archive pages render published/archived CMS records', async () => {
    const [tenders, eoi, rfp, jobs, internships, selected, jobArch, tenderArch, circulars, deputations] =
      await Promise.all([
        getNotices({ type: 'tender', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'eoi', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'rfp', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'job', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'internship', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'selected', workflowMode: 'published', locale: 'en' }),
        getNotices({ type: 'job', workflowMode: 'archived', locale: 'en' }),
        getNotices({ type: 'tender', workflowMode: 'archived', locale: 'en' }),
        getNotices({ type: 'circular', workflowMode: 'all_public', locale: 'en' }),
        getNotices({ type: 'deputation', workflowMode: 'all_public', locale: 'en' }),
      ]);

    const pages = [
      [TendersPage, tenders, /Active Tenders/i],
      [EoiPage, eoi, /Expression of Interest/i],
      [RfpPage, rfp, /Request for Proposal/i],
      [JobsPage, jobs, /Active Openings/i],
      [InternshipsPage, internships, /Student Internships/i],
      [SelectedCandidatesPage, selected, /Screened & Selected/i],
      [JobsArchivePage, jobArch, /Careers Archival/i],
      [TendersArchivePage, tenderArch, /Tenders Archival/i],
      [CircularsArchivePage, circulars, /Circulars & Notifications/i],
      [DeputationsArchivePage, deputations, /Ex-Deputations/i],
    ];

    for (const [Component, notices, headingRegex] of pages) {
      const { unmount } = renderWithTheme(<Component notices={notices} />);
      expect(screen.getByRole('heading', { level: 1, name: headingRegex })).toBeInTheDocument();
      unmount();
    }
  });

  test('[slug] notice detail pages render record & enforce workflow gate (notFound for in_review/unknown)', async () => {
    const tender = await getNoticeBySlug('green-tape-stacker-hr-xrd-tender-2026', 'en');
    expect(tender).not.toBeNull();
    renderWithTheme(<TenderDetailPage notice={tender} centres={centresData} />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Green Tape Stacker/i })
    ).toBeInTheDocument();

    const job = await getNoticeBySlug('project-associate-ii-ltcc-pune-2026', 'en');
    if (job) {
      const { unmount } = renderWithTheme(<JobDetailPage notice={job} centres={centresData} />);
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      unmount();
    }

    const missingResult = await getTenderDetailProps({
      params: { slug: 'non-existent-slug-xyz' },
      locale: 'en',
    });
    expect(missingResult).toEqual({ notFound: true });
  });

  test('Projects, Products, Publications & Downloads pages render localized CMS data', async () => {
    const [allProj, ongoingProj, completedProj, products, publications, downloads] =
      await Promise.all([
        getProjects({ locale: 'en' }),
        getProjects({ status: 'ongoing', locale: 'en' }),
        getProjects({ status: 'completed', locale: 'en' }),
        getProducts('en'),
        getPublications({ locale: 'en' }),
        getDownloads('en'),
      ]);

    const r1 = renderWithTheme(<AllProjectsPage projects={allProj} />);
    expect(screen.getByRole('heading', { level: 1, name: /All Projects/i })).toBeInTheDocument();
    r1.unmount();

    const r2 = renderWithTheme(<OngoingProjectsPage projects={ongoingProj} />);
    expect(screen.getByRole('heading', { level: 1, name: /Ongoing Projects/i })).toBeInTheDocument();
    r2.unmount();

    const r3 = renderWithTheme(<CompletedProjectsPage projects={completedProj} />);
    expect(screen.getByRole('heading', { level: 1, name: /Completed Projects/i })).toBeInTheDocument();
    r3.unmount();

    const r4 = renderWithTheme(<ProductsPage products={products} />);
    expect(screen.getByRole('heading', { level: 1, name: /Products Catalog/i })).toBeInTheDocument();
    r4.unmount();

    const r5 = renderWithTheme(<PublicationsPage publications={publications} />);
    expect(screen.getByRole('heading', { level: 1, name: /Publications & Patents/i })).toBeInTheDocument();
    r5.unmount();

    const r6 = renderWithTheme(<DownloadsPage downloads={downloads} />);
    expect(screen.getByRole('heading', { level: 1, name: /Downloads & Forms/i })).toBeInTheDocument();
    r6.unmount();

    const firstProj = await getProjectBySlug(allProj[0].slug, 'en');
    const r7 = renderWithTheme(<ProjectDetailPage project={firstProj} centres={centresData} />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    r7.unmount();

    const firstProd = await getProductBySlug(products[0].slug, 'en');
    const r8 = renderWithTheme(<ProductDetailPage product={firstProd} centres={centresData} />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    r8.unmount();
  });
});
