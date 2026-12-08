import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/styles/theme';
import AdminDashboardPage, { getServerSideProps } from '@/pages/admin/index';
import LoginPage from '@/pages/admin/login';
import RegisterPage from '@/pages/admin/register';
import noticesData from '@/data/notices.json';

const renderWithTheme = (ui) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

jest.setTimeout(15000);

describe('Admin Dashboard, Role-Tabbed Login & Register Pages', () => {
  test('redirects unauthenticated requests to /admin/login', async () => {
    const res = await getServerSideProps({ req: { headers: {} }, locale: 'en' });
    expect(res).toEqual({
      redirect: {
        destination: '/admin/login',
        permanent: false,
      },
    });
  });

  test('login page renders 3 role tabs (Admin, Reviewer, Super Admin), logos, Math CAPTCHA, and register link', async () => {
    window.fetch = jest.fn((url) => {
      if (String(url).startsWith('/api/auth/captcha')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ captchaToken: 'tok-123', question: '8 + 5 = ?' }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ authenticated: false, user: null }) });
    });

    renderWithTheme(<LoginPage />);

    expect(screen.getByRole('heading', { level: 1, name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /C-MET Official Logo/i })).toBeInTheDocument();
    expect(await screen.findByText('8 + 5 = ?')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Admin$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Reviewer$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Super Admin$/i })).toBeInTheDocument();
    expect(screen.queryByText(/Client Demo Accounts/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Creator → Reviewer/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create an Account/i })).toHaveAttribute(
      'href',
      '/admin/register'
    );

    fireEvent.click(screen.getByRole('tab', { name: /^Super Admin$/i }));
    expect(screen.getByRole('button', { name: /Sign In as Super Admin/i })).toBeInTheDocument();
  });

  test('register page validates password match and Math CAPTCHA and submits registration', async () => {
    window.fetch = jest.fn((url) => {
      if (String(url).startsWith('/api/auth/captcha')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ captchaToken: 'tok-reg', question: '10 + 4 = ?' }),
        });
      }
      if (String(url).startsWith('/api/auth/register')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ user: { username: 'newstaff', role: 'admin' } }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ authenticated: false, user: null }) });
    });

    renderWithTheme(<RegisterPage />);
    expect(screen.getByRole('heading', { level: 1, name: /Create Account/i })).toBeInTheDocument();
    expect(await screen.findByText('10 + 4 = ?')).toBeInTheDocument();

    fireEvent.change(document.getElementById('reg-name'), { target: { value: 'Priya Nair' } });
    fireEvent.change(document.getElementById('reg-username'), { target: { value: 'priyanair' } });
    fireEvent.change(document.getElementById('reg-password'), { target: { value: 'Secret@123' } });
    fireEvent.change(document.getElementById('reg-confirm-password'), { target: { value: 'Mismatch' } });
    fireEvent.click(screen.getByRole('button', { name: /Register Account/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();

    fireEvent.change(document.getElementById('reg-confirm-password'), { target: { value: 'Secret@123' } });
    fireEvent.change(document.getElementById('captcha-answer'), { target: { value: '14' } });
    fireEvent.click(screen.getByRole('button', { name: /Register Account/i }));

    await waitFor(() => {
      expect(window.fetch).toHaveBeenCalledWith(
        '/api/auth/register',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  test('admin (author) sees Author Workspace, can create drafts, and cannot see Publish/Inquiries/Users tabs', async () => {
    renderWithTheme(
      <AdminDashboardPage
        sessionUser={{ id: 'usr-admin', username: 'admin', name: 'Dr. A. Kulkarni', role: 'admin', centre: 'Pune' }}
        initialCollection="notices"
        initialItems={noticesData.slice(0, 4)}
      />
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /C-MET Content Management Dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Admin Author Workspace/i)).toBeInTheDocument();
    expect(screen.getByText(/ROLE: ADMIN/i)).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Citizen Inquiries/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Users & Roles/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Staff Directory/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Publish /i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /New Entry/i }));
    expect(await screen.findByText(/Create New Entry \(notices\)/i)).toBeInTheDocument();
  });

  test('reviewer sees Review Queue, hides New Entry/Users, approves in_review items, and views Inquiries', async () => {
    const reviewItem = {
      id: 'notice-test-review-001',
      slug: 'sample-review-item',
      type: 'job',
      refNo: 'CMET/REV/2026/01',
      title: { en: 'Sample Pending Review Job Notice', hi: 'समीक्षाधीन भर्ती सूचना' },
      centre: 'Pune',
      publishedOn: '2026-12-01',
      workflowStatus: 'in_review',
      files: [],
    };

    global.fetch = jest.fn((url) => {
      if (String(url).startsWith('/api/inquiries')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            items: [
              {
                ticketId: 'CMET-INQ-900001',
                name: 'Ravi Kumar',
                email: 'ravi@example.in',
                centre: 'Pune HQ',
                subject: 'LTCC Prototyping Query',
                message: 'Seeking trial batch timeline.',
                submittedAt: '2026-12-01T10:00:00Z',
              },
            ],
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ item: { ...reviewItem, workflowStatus: 'published' }, items: [reviewItem] }),
      });
    });

    renderWithTheme(
      <AdminDashboardPage
        sessionUser={{ id: 'usr-reviewer', username: 'reviewer', name: 'Content Reviewer', role: 'reviewer', centre: 'Pune' }}
        initialCollection="notices"
        initialItems={[reviewItem]}
      />
    );

    expect(screen.getByText(/Editorial Review & Approval Queue/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /New Entry/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Users & Roles/i })).not.toBeInTheDocument();

    const publishBtn = screen.getByLabelText(new RegExp(`Publish ${reviewItem.title.en.slice(0, 20)}`, 'i'));
    fireEvent.click(publishBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/cms/notices',
        expect.objectContaining({ method: 'PATCH' })
      );
    });

    fireEvent.click(screen.getByRole('tab', { name: /Citizen Inquiries/i }));
    await waitFor(() => {
      expect(screen.getByText('CMET-INQ-900001')).toBeInTheDocument();
      expect(screen.getByText('LTCC Prototyping Query')).toBeInTheDocument();
    });
  });

  test('super_admin sees all governance tabs including Staff Directory and Users & Roles', async () => {
    global.fetch = jest.fn((url) => {
      if (String(url).startsWith('/api/users')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            items: [
              {
                id: 'usr-admin',
                username: 'admin',
                name: 'Dr. A. Kulkarni',
                role: 'admin',
                centre: 'Pune HQ',
                designation: 'Author',
                active: true,
              },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ items: [] }) });
    });

    renderWithTheme(
      <AdminDashboardPage
        sessionUser={{ id: 'usr-superadmin', username: 'superadmin', name: 'Super Admin', role: 'super_admin', centre: 'Pune HQ' }}
        initialCollection="notices"
        initialItems={noticesData.slice(0, 2)}
      />
    );

    expect(screen.getByText(/Super Admin Governance Console/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New Entry/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Staff Directory/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Hero Carousel/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Users & Roles/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Users & Roles/i }));
    await waitFor(() => {
      expect(screen.getByText(/Dr\. A\. Kulkarni/i)).toBeInTheDocument();
    });
  });

  test('every user can view Active Sessions with IP/timestamp and log out a single session or all sessions', async () => {
    global.fetch = jest.fn((url, opts) => {
      if (String(url).startsWith('/api/auth/sessions') && opts?.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ok: true, revokedCurrent: false }),
        });
      }
      if (String(url).startsWith('/api/auth/sessions')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            currentJti: 'jti-1',
            sessions: [
              {
                jti: 'jti-1',
                ip: '192.168.1.40',
                userAgent: 'Mozilla/5.0 Chrome/130.0 Linux',
                createdAt: '2026-12-04T10:30:00.000Z',
                expiresAt: Date.now() + 3600000,
              },
              {
                jti: 'jti-2',
                ip: '10.10.0.15',
                userAgent: 'Mozilla/5.0 Firefox/132.0 Windows',
                createdAt: '2026-12-04T09:15:00.000Z',
                expiresAt: Date.now() + 3600000,
              },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ items: [] }) });
    });

    renderWithTheme(
      <AdminDashboardPage
        sessionUser={{ id: 'usr-admin', username: 'admin', name: 'Dr. A. Kulkarni', role: 'admin', jti: 'jti-1' }}
        initialCollection="notices"
        initialItems={[]}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: /Active Sessions/i }));
    expect(await screen.findByText('192.168.1.40')).toBeInTheDocument();
    expect(screen.getByText('10.10.0.15')).toBeInTheDocument();
    expect(screen.getByText('Current Session')).toBeInTheDocument();
    expect(screen.getByText(/Log Out All Sessions/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/^Log Out Session$/i));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/auth/sessions?jti=jti-2',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  test('Analytics tab loads filterable content counts, user stats, and traffic metrics for admin', async () => {
    global.fetch = jest.fn((url) => {
      if (String(url).startsWith('/api/analytics')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            content: {
              totalRecords: 18,
              unfilteredTotal: 42,
              withAttachments: 9,
              byCategory: {
                jobs: 4,
                tenders: 5,
                eoi: 1,
                rfp: 1,
                internships: 1,
                selectedCandidates: 1,
                circulars: 1,
                projects: 2,
                patents: 1,
                publications: 1,
                products: 0,
                downloads: 0,
              },
              byWorkflowStatus: { draft: 2, in_review: 3, published: 12, archived: 1 },
              byCentre: { Pune: 12, Hyderabad: 6 },
              byUploader: [{ username: 'admin', name: 'Dr. A. Kulkarni', count: 10 }],
              facets: {
                centres: ['Hyderabad', 'Pune', 'Thrissur'],
                uploaders: [{ username: 'admin', name: 'Dr. A. Kulkarni' }],
                workflowStatuses: ['draft', 'in_review', 'published', 'archived'],
              },
            },
            usersAndTraffic: {
              totalRegistered: 5,
              activeUsers: 4,
              inactiveUsers: 1,
              byRole: { super_admin: 1, reviewer: 1, admin: 3 },
              activeSessionsCount: 2,
              uniqueLoggedInUsers: 2,
              totalPageViews: 120,
              totalApiHits: 85,
              totalVisits: 205,
              topPages: [{ path: '/tenders', hits: 45 }],
              topApis: [{ path: '/api/notices', hits: 52 }],
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ items: [] }) });
    });

    renderWithTheme(
      <AdminDashboardPage
        sessionUser={{ id: 'usr-admin', username: 'admin', name: 'Dr. A. Kulkarni', role: 'admin' }}
        initialCollection="notices"
        initialItems={[]}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: /^Analytics$/i }));
    expect(await screen.findByText(/Content & Portal Analytics/i)).toBeInTheDocument();
    expect(await screen.findByText(/Member Registration, Active Sessions & Traffic Analytics/i)).toBeInTheDocument();
    expect(screen.getByText('/tenders')).toBeInTheDocument();
    expect(screen.getByText('/api/notices')).toBeInTheDocument();
    expect(screen.getByText('4 / 1')).toBeInTheDocument();
  });
});
