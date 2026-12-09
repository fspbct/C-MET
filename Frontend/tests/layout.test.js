import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';
import AccessibilityBar from '@/components/layout/AccessibilityBar';
import Header from '@/components/layout/Header';
import MegaMenu from '@/components/layout/MegaMenu';
import Footer from '@/components/layout/Footer';
import NoticeTicker from '@/components/common/NoticeTicker';
import DataTable from '@/components/common/DataTable';
import DocumentList from '@/components/common/DocumentList';
import SectionTitle from '@/components/common/SectionTitle';
import RouteProgressBar from '@/components/layout/RouteProgressBar';
import ScrollToTopButton from '@/components/common/ScrollToTopButton';
import LazyViewportSection from '@/components/common/LazyViewportSection';
import ProgressiveImage from '@/components/common/ProgressiveImage';

const renderWithTheme = (component) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe('C-MET Layout & Common Components', () => {
  test('AccessibilityBar consolidates font scaling and contrast inside Accessibility Tools and hides Login when logged in', async () => {
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: false, user: null }),
    });

    const { unmount } = renderWithTheme(<AccessibilityBar />);
    expect(await screen.findByRole('link', { name: /Login/i })).toBeInTheDocument();

    const toolsBtn = screen.getByRole('button', { name: /Accessibility Tools/i });
    expect(toolsBtn).toBeInTheDocument();
    expect(screen.queryByText('A-')).not.toBeInTheDocument();

    fireEvent.click(toolsBtn);
    expect(screen.getByText('A-')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('A+')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /High Contrast/i })).toBeInTheDocument();
    unmount();

    // Authenticated state hides Login and shows Dashboard + Logout
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        authenticated: true,
        user: { username: 'admin', role: 'admin' },
      }),
    });
    renderWithTheme(<AccessibilityBar />);
    expect(await screen.findByRole('button', { name: /Logout/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Login$/i })).not.toBeInTheDocument();
  });

  test('Header renders C-MET identity and logo', () => {
    renderWithTheme(<Header />);
    const logoImg = screen.getByAltText('C-MET Logo');
    expect(logoImg).toBeInTheDocument();
  });

  test('MegaMenu renders primary navigation items', () => {
    renderWithTheme(<MegaMenu />);
    expect(screen.getByRole('navigation', { name: 'Main Navigation' })).toBeInTheDocument();
  });

  test('Footer renders 4 government columns, CDAC hosting attribution, and social media logos', () => {
    renderWithTheme(<Footer />);
    expect(screen.getByText(/Explore C-MET/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Website Policies/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Useful Links/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact Information/i)).toBeInTheDocument();
    expect(screen.getByText(/Designed, developed and hosted by CDAC\./i)).toBeInTheDocument();
    expect(screen.getByText(/Content Owned & Maintained by C-MET/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/C-MET WhatsApp Connect/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/C-MET Official YouTube Channel/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/LinkedIn/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Instagram/i)).toBeInTheDocument();
  });

  test('NoticeTicker displays active announcement', () => {
    const mockNotices = [
      {
        id: '1',
        title: 'Open Tender for HR-XRD System',
        category: 'Tender',
        isNew: true,
        isUrgent: true,
      },
    ];
    renderWithTheme(<NoticeTicker notices={mockNotices} />);
    expect(screen.getByText('Open Tender for HR-XRD System')).toBeInTheDocument();
  });

  test('DataTable renders headers and data with search filter', () => {
    const columns = [
      { id: 'tenderNo', label: 'Tender No' },
      { id: 'title', label: 'Title' },
    ];
    const data = [
      { id: '1', tenderNo: 'PN/001', title: 'Tape Stacker Machine' },
      { id: '2', tenderNo: 'PN/002', title: 'Gas Analyzer' },
    ];
    renderWithTheme(<DataTable columns={columns} data={data} />);
    expect(screen.getByText('Tape Stacker Machine')).toBeInTheDocument();
    expect(screen.getByText('Gas Analyzer')).toBeInTheDocument();
  });

  test('DocumentList renders downloadable documents', () => {
    const docs = [{ fileName: 'Tender_Document.pdf', fileUrl: '/doc.pdf', fileSize: '1.2 MB' }];
    renderWithTheme(<DocumentList documents={docs} />);
    expect(screen.getByText('Tender_Document.pdf')).toBeInTheDocument();
    expect(screen.getByText(/1.2 MB/)).toBeInTheDocument();
  });

  test('SectionTitle renders heading and subtitle', () => {
    renderWithTheme(
      <SectionTitle title="R & D Activities" subtitle="Research thrust areas at C-MET" />
    );
    expect(screen.getByText('R & D Activities')).toBeInTheDocument();
    expect(screen.getByText('Research thrust areas at C-MET')).toBeInTheDocument();
  });

  test('DataTable preserves newest-first order and highlights isNew rows with NEW badge', () => {
    const columns = [
      { id: 'tenderNo', label: 'Tender No' },
      { id: 'title', label: 'Title' },
    ];
    const data = [
      { id: 'latest', tenderNo: 'Z-999', title: 'Brand New Latest Tender', isNew: true },
      { id: 'older', tenderNo: 'A-001', title: 'Older Archive Tender', isNew: false },
    ];
    const { container } = renderWithTheme(<DataTable columns={columns} data={data} />);

    // NEW chip badge is rendered and row order keeps 'latest' first despite Z-999 vs A-001
    expect(screen.getByText('NEW')).toBeInTheDocument();
    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0]).toHaveAttribute('data-is-new', 'true');
    expect(rows[0].textContent).toContain('Brand New Latest Tender');
    expect(rows[1].textContent).toContain('Older Archive Tender');
  });

  test('RouteProgressBar renders safely without router events', () => {
    const { container } = renderWithTheme(<RouteProgressBar />);
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
  });

  test('ScrollToTopButton reveals after scrolling down and scrolls to top on click', () => {
    window.scrollY = 350;
    window.scrollTo = jest.fn();
    renderWithTheme(<ScrollToTopButton />);

    const topBtn = screen.getByLabelText(/Move to top/i);
    expect(topBtn).toBeInTheDocument();
    fireEvent.click(topBtn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  test('LazyViewportSection defers mounting until hovered/intersected with blurred shimmer shell', () => {
    const originalIO = window.IntersectionObserver;
    window.IntersectionObserver = jest.fn(() => ({
      observe: jest.fn(),
      disconnect: jest.fn(),
    }));

    try {
      const { container } = renderWithTheme(
        <LazyViewportSection minHeight={300}>
          <div>Deferred Heavy Content</div>
        </LazyViewportSection>
      );

      expect(screen.queryByText('Deferred Heavy Content')).not.toBeInTheDocument();
      const shell = container.querySelector('.cmet-lazy-blur-shell');
      expect(shell).toBeInTheDocument();

      fireEvent.mouseEnter(shell);
      expect(screen.getByText('Deferred Heavy Content')).toBeInTheDocument();
    } finally {
      window.IntersectionObserver = originalIO;
    }
  });

  test('ProgressiveImage renders blurred shimmer placeholder until image finishes loading', () => {
    const { container } = renderWithTheme(
      <ProgressiveImage src="https://cmet.gov.in/sites/default/files/2024-03/pune.jpg" alt="Pune Lab" />
    );

    expect(container.querySelector('.cmet-blur-placeholder')).toBeInTheDocument();
    const img = screen.getByAltText('Pune Lab');
    fireEvent.load(img);
    expect(container.querySelector('.cmet-blur-placeholder')).toBeNull();
  });
});
