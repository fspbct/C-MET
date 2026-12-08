/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import {
  authenticateAdminUser,
  createSessionToken,
  createTrackedSession,
  verifySessionToken,
  getSessionFromRequest,
  canPublish,
  getRolePermissions,
  setSessionCookie,
} from '@/lib/cms/auth';
import uploadHandler from '@/pages/api/upload';
import uploadsHandler from '@/pages/api/uploads/[...slug]';
import usersHandler from '@/pages/api/users/index';
import inquiriesHandler from '@/pages/api/inquiries';
import cmsHandler from '@/pages/api/cms/[collection]';
import sessionsHandler from '@/pages/api/auth/sessions';
import captchaHandler from '@/pages/api/auth/captcha';
import loginHandler from '@/pages/api/auth/login';
import analyticsHandler from '@/pages/api/analytics/index';
import trackHandler from '@/pages/api/analytics/track';
import registerHandler from '@/pages/api/auth/register';
import contactHandler from '@/pages/api/contact';
import galleryHandler from '@/pages/api/gallery/index';
import {
  validateLoginInput,
  validateRegisterInput,
  validateContactInput,
  validateCmsRecordInput,
} from '@/lib/validation';
import { sortAndMarkNewest } from '@/lib/cms/sort';
import { createMathCaptchaChallenge, verifyMathCaptcha } from '@/lib/cms/captcha';
import { queryCollection, slugify } from '@/lib/cms/store';
import {
  getNotices,
  getProjects,
  getPublications,
  getProducts,
  getDownloads,
  localizeValue,
} from '@/lib/api';

describe('CMS Auth, Workflow Visibility & JSON Store APIs', () => {
  test('authenticates admin, reviewer, and super_admin accounts and verifies HMAC session token', () => {
    const adminAuthor = authenticateAdminUser('admin', 'Cmet@2026');
    expect(adminAuthor).not.toBeNull();
    expect(adminAuthor.role).toBe('admin');
    expect(canPublish(adminAuthor.role)).toBe(false);

    const reviewer = authenticateAdminUser('reviewer', 'Cmet@2026');
    expect(reviewer).not.toBeNull();
    expect(reviewer.role).toBe('reviewer');
    expect(canPublish(reviewer.role)).toBe(true);

    const superAdmin = authenticateAdminUser('superadmin', 'Cmet@2026');
    expect(superAdmin).not.toBeNull();
    expect(superAdmin.role).toBe('super_admin');
    expect(canPublish(superAdmin.role)).toBe(true);

    const token1 = createSessionToken(reviewer);
    const token2 = createSessionToken(reviewer);
    expect(token1).not.toBe(token2);
    const decoded = verifySessionToken(token1);
    expect(decoded.username).toBe('reviewer');
    expect(decoded.jti).toBeTruthy();
    expect(verifySessionToken(`${token1}tampered`)).toBeNull();

    // HTTP IP-address login omits Secure flag; HTTPS proxy includes Secure
    const headersHttp = {};
    setSessionCookie(
      { setHeader: (k, v) => { headersHttp[k] = v; } },
      token1,
      { headers: { host: '192.168.1.50:3000' }, socket: {} }
    );
    expect(headersHttp['Set-Cookie']).not.toContain('; Secure');

    const headersHttps = {};
    setSessionCookie(
      { setHeader: (k, v) => { headersHttps[k] = v; } },
      token1,
      { headers: { 'x-forwarded-proto': 'https' }, socket: {} }
    );
    expect(headersHttps['Set-Cookie']).toContain('; Secure');

    expect(authenticateAdminUser('superadmin', 'wrong-pass')).toBeNull();
  });

  test('/api/uploads serves uploaded PDFs dynamically and blocks path traversal', () => {
    const mockRes = () => {
      const headers = {};
      return {
        statusCode: 200,
        headers,
        body: null,
        setHeader(k, v) {
          headers[k] = v;
        },
        status(code) {
          this.statusCode = code;
          return this;
        },
        send(buf) {
          this.body = buf;
          return this;
        },
        json(obj) {
          this.body = obj;
          return this;
        },
        end() {
          return this;
        },
      };
    };

    const okRes = mockRes();
    uploadsHandler(
      { method: 'GET', query: { slug: ['tenders', 'PoC_Phase_Evaluation_Results-status-1796375547305.pdf'] } },
      okRes
    );
    expect(okRes.statusCode).toBe(200);
    expect(okRes.headers['Content-Type']).toBe('application/pdf');
    expect(Buffer.isBuffer(okRes.body)).toBe(true);

    const badRes = mockRes();
    uploadsHandler({ method: 'GET', query: { slug: ['..', 'admin-users.json'] } }, badRes);
    expect(badRes.statusCode).toBe(403);

    // Upload to any category (jobs / projects) -> returned URL resolves immediately via /api/uploads
    const adminToken = createSessionToken({ id: 'usr-admin', username: 'admin', role: 'admin' });
    const samplePdfBase64 = Buffer.from('%PDF-1.4\n%test\n').toString('base64');
    for (const cat of ['jobs', 'projects']) {
      const upRes = mockRes();
      uploadHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: {
            fileName: `${cat}-sample.pdf`,
            mimeType: 'application/pdf',
            base64Data: `data:application/pdf;base64,${samplePdfBase64}`,
            category: cat,
          },
        },
        upRes
      );
      expect(upRes.statusCode).toBe(201);
      const urlParts = upRes.body.file.url.replace(/^\/uploads\//, '').split('/');
      const dlRes = mockRes();
      uploadsHandler({ method: 'GET', query: { slug: urlParts } }, dlRes);
      expect(dlRes.statusCode).toBe(200);
      expect(dlRes.headers['Content-Type']).toBe('application/pdf');
      const diskPath = path.join(process.cwd(), 'public', 'uploads', ...urlParts);
      if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
    }
  });

  test('enforces strict RBAC across /api/users, /api/inquiries, and /api/cms/[collection]', () => {
    const adminToken = createSessionToken({ id: 'usr-admin', username: 'admin', role: 'admin' });
    const reviewerToken = createSessionToken({ id: 'usr-reviewer', username: 'reviewer', role: 'reviewer' });
    const superToken = createSessionToken({ id: 'usr-superadmin', username: 'superadmin', role: 'super_admin' });

    expect(getRolePermissions('admin').canCreate).toBe(true);
    expect(getRolePermissions('admin').canPublish).toBe(false);
    expect(getRolePermissions('reviewer').canCreate).toBe(false);
    expect(getRolePermissions('reviewer').canPublish).toBe(true);
    expect(getRolePermissions('super_admin').canManageUsers).toBe(true);

    const makeRes = () => ({
      statusCode: 200,
      body: null,
      setHeader() {},
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    const reqWithToken = (method, token, query = {}, body = {}) => ({
      method,
      cookies: { cmet_admin_session: token },
      headers: {},
      query,
      body,
    });

    // Users API restricted to super_admin
    const rAdminUsers = makeRes();
    usersHandler(reqWithToken('GET', adminToken), rAdminUsers);
    expect(rAdminUsers.statusCode).toBe(403);

    const rSuperUsers = makeRes();
    usersHandler(reqWithToken('GET', superToken), rSuperUsers);
    expect(rSuperUsers.statusCode).toBe(200);
    expect(Array.isArray(rSuperUsers.body.items)).toBe(true);

    // Inquiries restricted to reviewer & super_admin
    const rAdminInq = makeRes();
    inquiriesHandler(reqWithToken('GET', adminToken), rAdminInq);
    expect(rAdminInq.statusCode).toBe(403);

    const rRevInq = makeRes();
    inquiriesHandler(reqWithToken('GET', reviewerToken), rRevInq);
    expect(rRevInq.statusCode).toBe(200);

    // Reviewer cannot POST new CMS records; Admin cannot GET staff collection
    const rRevPost = makeRes();
    cmsHandler(reqWithToken('POST', reviewerToken, { collection: 'notices' }, { title: 'Test' }), rRevPost);
    expect(rRevPost.statusCode).toBe(403);

    const rAdminStaff = makeRes();
    cmsHandler(reqWithToken('GET', adminToken, { collection: 'staff' }), rAdminStaff);
    expect(rAdminStaff.statusCode).toBe(403);
  });

  test('tracks multiple sessions per user with IP/timestamp and revokes individual or all sessions', () => {
    const user = { id: 'usr-admin', username: 'admin', name: 'Dr. A. Kulkarni', role: 'admin', centre: 'Pune HQ' };
    const tokA = createTrackedSession(user, {
      headers: { 'x-forwarded-for': '192.168.1.10', 'user-agent': 'Chrome/130 Linux' },
      socket: {},
    });
    const tokB = createTrackedSession(user, {
      headers: { 'x-forwarded-for': '10.0.0.5', 'user-agent': 'Firefox/132 Windows' },
      socket: {},
    });

    const decA = verifySessionToken(tokA);
    const decB = verifySessionToken(tokB);
    expect(decA.jti).not.toBe(decB.jti);

    const makeRes = () => ({
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) {
        this.headers[k] = v;
      },
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    try {
      // List sessions for user via token A
      const listRes = makeRes();
      sessionsHandler(
        { method: 'GET', cookies: { cmet_admin_session: tokA }, headers: {}, query: {} },
        listRes
      );
      expect(listRes.statusCode).toBe(200);
      expect(listRes.body.currentJti).toBe(decA.jti);
      expect(listRes.body.sessions.some((s) => s.ip === '192.168.1.10')).toBe(true);
      expect(listRes.body.sessions.some((s) => s.ip === '10.0.0.5')).toBe(true);

      // Revoke session B from session A -> B becomes invalid, A stays valid
      const revokeBRes = makeRes();
      sessionsHandler(
        {
          method: 'DELETE',
          cookies: { cmet_admin_session: tokA },
          headers: {},
          query: { jti: decB.jti },
        },
        revokeBRes
      );
      expect(revokeBRes.statusCode).toBe(200);
      expect(revokeBRes.body.revokedCurrent).toBe(false);
      expect(getSessionFromRequest({ cookies: { cmet_admin_session: tokB }, headers: {} })).toBeNull();
      expect(getSessionFromRequest({ cookies: { cmet_admin_session: tokA }, headers: {} })).not.toBeNull();

      // Revoke all sessions -> A also invalidated and cookie cleared
      const revokeAllRes = makeRes();
      sessionsHandler(
        {
          method: 'DELETE',
          cookies: { cmet_admin_session: tokA },
          headers: {},
          query: { all: 'true' },
        },
        revokeAllRes
      );
      expect(revokeAllRes.statusCode).toBe(200);
      expect(revokeAllRes.body.revokedAll).toBe(true);
      expect(revokeAllRes.headers['Set-Cookie']).toContain('Max-Age=0');
      expect(getSessionFromRequest({ cookies: { cmet_admin_session: tokA }, headers: {} })).toBeNull();
    } finally {
      const sessionsPath = path.join(process.cwd(), 'data', 'sessions.json');
      if (fs.existsSync(sessionsPath)) {
        fs.writeFileSync(sessionsPath, '[]\n', 'utf-8');
      }
    }
  });

  test('generates Math CAPTCHA via /api/auth/captcha, enforces verification on login, and blocks replay', () => {
    const makeRes = () => ({
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) {
        this.headers[k] = v;
      },
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    const capRes = makeRes();
    captchaHandler({ method: 'GET' }, capRes);
    expect(capRes.statusCode).toBe(200);
    expect(capRes.body.captchaToken).toBeTruthy();
    expect(capRes.body.question).toMatch(/^\d+\s[+\-×]\s\d+\s=\s\?$/);
    expect(capRes.body.answer).toBeUndefined();

    // Evaluate expected answer for test
    const expr = capRes.body.question.replace(' = ?', '').replace('×', '*');
    const [left, op, right] = expr.split(' ');
    const a = Number(left);
    const b = Number(right);
    const expected = op === '+' ? a + b : op === '-' ? a - b : a * b;

    // Wrong answer rejected by login API
    const badLoginRes = makeRes();
    loginHandler(
      {
        method: 'POST',
        headers: {},
        socket: {},
        body: {
          username: 'admin',
          password: 'Cmet@2026',
          role: 'admin',
          captchaToken: capRes.body.captchaToken,
          captchaAnswer: String(expected + 99),
        },
      },
      badLoginRes
    );
    expect(badLoginRes.statusCode).toBe(400);

    // Correct answer succeeds once, then replay is rejected
    const challenge2 = createMathCaptchaChallenge();
    const expr2 = challenge2.question.replace(' = ?', '').replace('×', '*');
    const [l2, op2, r2] = expr2.split(' ');
    const ans2 = op2 === '+' ? Number(l2) + Number(r2) : op2 === '-' ? Number(l2) - Number(r2) : Number(l2) * Number(r2);

    const okLoginRes = makeRes();
    try {
      loginHandler(
        {
          method: 'POST',
          headers: {},
          socket: {},
          body: {
            username: 'admin',
            password: 'Cmet@2026',
            role: 'admin',
            captchaToken: challenge2.captchaToken,
            captchaAnswer: String(ans2),
          },
        },
        okLoginRes
      );
      expect(okLoginRes.statusCode).toBe(200);
      expect(okLoginRes.body.user.username).toBe('admin');

      // Replay fails
      expect(verifyMathCaptcha(challenge2.captchaToken, ans2).valid).toBe(false);
    } finally {
      const sessionsPath = path.join(process.cwd(), 'data', 'sessions.json');
      if (fs.existsSync(sessionsPath)) {
        fs.writeFileSync(sessionsPath, '[]\n', 'utf-8');
      }
    }
  });

  test('public queries exclude draft and in_review records until published', async () => {
    const publicNotices = await getNotices({ type: 'job', workflowMode: 'published', locale: 'en' });
    expect(publicNotices.every((n) => (n.workflowStatus || 'published') === 'published')).toBe(true);
    expect(publicNotices.some((n) => n.id === 'notice-job-001')).toBe(true);
    expect(publicNotices.some((n) => n.id === 'notice-job-arch-001')).toBe(false);

    const adminArchived = queryCollection('notices', {
      includeAllWorkflows: true,
      workflowStatus: 'archived',
    });
    expect(adminArchived.items.some((n) => n.id === 'notice-job-arch-001')).toBe(true);
  });

  test('bilingual localizeValue unwraps en and hi cleanly', () => {
    const sample = { title: { en: 'Tender', hi: 'निविदा' }, count: 3 };
    expect(localizeValue(sample, 'en').title).toBe('Tender');
    expect(localizeValue(sample, 'hi').title).toBe('निविदा');
    expect(slugify('Hello C-MET World 2026!')).toBe('hello-c-met-world-2026');
  });

  test('dynamic getters return published projects, publications/patents, products, and downloads', async () => {
    const ongoing = await getProjects({ status: 'ongoing', locale: 'en' });
    const completed = await getProjects({ status: 'completed', locale: 'en' });
    expect(ongoing.length).toBeGreaterThan(0);
    expect(completed.length).toBeGreaterThan(0);

    const pubs = await getPublications({ kind: 'publication', locale: 'hi' });
    const patents = await getPublications({ kind: 'patent', locale: 'en' });
    expect(pubs.length).toBeGreaterThan(0);
    expect(patents.length).toBeGreaterThan(0);

    const products = await getProducts('en');
    const downloads = await getDownloads('en');
    expect(products.length).toBeGreaterThan(0);
    expect(downloads.length).toBeGreaterThan(0);
  });

  test('analytics API serves admin/reviewer/super_admin, filters content, and tracks traffic', () => {
    const tmpAnalytics = path.join('/tmp', `cmet-analytics-test-${Date.now()}.json`);
    process.env.CMET_ANALYTICS_FILE = tmpAnalytics;

    const makeRes = () => ({
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) {
        this.headers[k] = v;
      },
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    try {
      // Unauthenticated request blocked
      const unauthRes = makeRes();
      analyticsHandler({ method: 'GET', cookies: {}, headers: {}, query: {} }, unauthRes);
      expect(unauthRes.statusCode).toBe(401);

      // Record sample page + API visits
      const trackRes = makeRes();
      trackHandler({ method: 'POST', body: { kind: 'page', path: '/tenders' } }, trackRes);
      expect(trackRes.statusCode).toBe(200);
      trackHandler({ method: 'POST', body: { kind: 'api', path: '/api/notices' } }, makeRes());

      const adminToken = createSessionToken({ id: 'usr-admin', username: 'admin', role: 'admin', name: 'Admin' });
      const reviewerToken = createSessionToken({ id: 'usr-rev', username: 'reviewer', role: 'reviewer', name: 'Reviewer' });
      const superToken = createSessionToken({ id: 'usr-super', username: 'superadmin', role: 'super_admin', name: 'Super' });

      // All three roles can access analytics
      [adminToken, reviewerToken, superToken].forEach((token) => {
        const res = makeRes();
        analyticsHandler(
          { method: 'GET', cookies: { cmet_admin_session: token }, headers: {}, query: {} },
          res
        );
        expect(res.statusCode).toBe(200);
        expect(res.body.content.byCategory.tenders).toBeGreaterThan(0);
        expect(res.body.content.byCategory.projects).toBeGreaterThan(0);
        expect(res.body.usersAndTraffic.totalRegistered).toBeGreaterThan(0);
        expect(res.body.usersAndTraffic.topPages[0]).toEqual({ path: '/tenders', hits: 1 });
        expect(res.body.usersAndTraffic.topApis[0]).toEqual({ path: '/api/notices', hits: 1 });
      });

      // Centre + uploadedBy filter checks
      const centreRes = makeRes();
      analyticsHandler(
        {
          method: 'GET',
          cookies: { cmet_admin_session: reviewerToken },
          headers: {},
          query: { centre: 'Hyderabad', workflowStatus: 'published' },
        },
        centreRes
      );
      expect(centreRes.statusCode).toBe(200);
      expect(Object.keys(centreRes.body.content.byCentre)).toEqual(['Hyderabad']);

      // Date window filter excluding future distant dates works
      const futureRes = makeRes();
      analyticsHandler(
        {
          method: 'GET',
          cookies: { cmet_admin_session: superToken },
          headers: {},
          query: { dateFrom: '2099-01-01', dateTo: '2099-12-31' },
        },
        futureRes
      );
      expect(futureRes.statusCode).toBe(200);
      expect(futureRes.body.content.totalRecords).toBe(0);
    } finally {
      delete process.env.CMET_ANALYTICS_FILE;
      if (fs.existsSync(tmpAnalytics)) {
        fs.unlinkSync(tmpAnalytics);
      }
    }
  });

  test('input validation & security sanitization block XSS, invalid dates, weak passwords, and unsafe attachments', () => {
    // Login validation
    expect(
      validateLoginInput({
        username: 'bad<script>',
        password: 'Cmet@2026',
        captchaToken: 't',
        captchaAnswer: '4',
      }).valid
    ).toBe(false);

    // Registration validation: weak password vs strong password
    expect(
      validateRegisterInput(
        {
          name: 'Priya Nair',
          username: 'priyanair',
          email: 'priya@cmet.gov.in',
          password: 'weak',
          confirmPassword: 'weak',
          captchaToken: 't',
          captchaAnswer: '4',
        },
        { requireConfirm: true, requireCaptcha: true }
      ).valid
    ).toBe(false);

    // Contact validation: XSS in message + invalid phone
    const badContact = validateContactInput({
      name: 'Anita',
      email: 'anita@example.org',
      phone: 'abc',
      subject: 'Test Inquiry',
      message: '<script>alert(1)</script> seeking test details',
    });
    expect(badContact.valid).toBe(false);
    expect(badContact.errors.phone).toBeTruthy();
    expect(badContact.errors.message).toBeTruthy();

    // CMS validation: closing date earlier than publish date & javascript: file URL
    const badCms = validateCmsRecordInput('notices', {
      title: { en: 'Valid Tender Notice Title' },
      publishedOn: '2026-12-10',
      closingOn: '2026-12-01',
      files: [{ name: 'bad.pdf', url: 'javascript:alert(1)' }],
    });
    expect(badCms.valid).toBe(false);
    expect(badCms.errors.closingOn).toBeTruthy();
    expect(badCms.errors.files).toBeTruthy();

    // Server API handlers enforce validation before persistence
    const makeRes = () => ({
      statusCode: 200,
      body: null,
      setHeader() {},
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    const badRegRes = makeRes();
    registerHandler(
      {
        method: 'POST',
        body: {
          name: 'User',
          username: 'validuser',
          password: 'password123',
          captchaToken: 'tok',
          captchaAnswer: '5',
        },
      },
      badRegRes
    );
    expect(badRegRes.statusCode).toBe(400);

    const badContactRes = makeRes();
    contactHandler(
      {
        method: 'POST',
        body: {
          name: 'User',
          email: 'bad-email',
          subject: 'Hi',
          message: 'Too short',
        },
      },
      badContactRes
    );
    expect(badContactRes.statusCode).toBe(400);

    const adminToken = createSessionToken({ id: 'usr-admin', username: 'admin', role: 'admin', name: 'Admin' });
    const badCmsRes = makeRes();
    cmsHandler(
      {
        method: 'POST',
        query: { collection: 'notices' },
        cookies: { cmet_admin_session: adminToken },
        headers: {},
        body: { title: { en: '<script>alert(1)</script>' } },
      },
      badCmsRes
    );
    expect(badCmsRes.statusCode).toBe(400);
  });

  test('sortAndMarkNewest places latest created/published tenders, jobs, products, projects & patents first with isNew badge', () => {
    const now = new Date('2026-12-07T12:00:00Z').getTime();
    const sorted = sortAndMarkNewest(
      [
        {
          id: 'old-1',
          title: 'Older Tender',
          publishedOn: '2025-05-01',
          createdAt: '2025-05-01T10:00:00Z',
          workflowStatus: 'published',
        },
        {
          id: 'same-day-first',
          title: 'Morning Tender',
          publishedOn: '2026-12-07',
          createdAt: '2026-12-07T08:00:00Z',
          workflowStatus: 'published',
        },
        {
          id: 'same-day-newest',
          title: 'Afternoon Published Tender',
          publishedOn: '2026-12-07',
          createdAt: '2026-12-07T09:00:00Z',
          reviewedAt: '2026-12-07T11:30:00Z',
          workflowStatus: 'published',
        },
      ],
      now
    );

    expect(sorted[0].id).toBe('same-day-newest');
    expect(sorted[0].isNew).toBe(true);
    expect(sorted[1].id).toBe('same-day-first');
    expect(sorted[1].isNew).toBe(true);
    expect(sorted[2].id).toBe('old-1');
    expect(sorted[2].isNew).toBe(false);
  });

  test('photo gallery upload enforces images-only + 5 MB cap, and /api/gallery enforces public/private privacy & filters', () => {
    const tmpGallery = path.join('/tmp', `cmet-gallery-test-${Date.now()}.json`);
    process.env.CMET_GALLERY_FILE = tmpGallery;
    fs.writeFileSync(tmpGallery, '[]\n', 'utf-8');

    const makeRes = () => ({
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) {
        this.headers[k] = v;
      },
      status(c) {
        this.statusCode = c;
        return this;
      },
      json(d) {
        this.body = d;
        return this;
      },
    });

    try {
      const adminToken = createSessionToken({ id: 'usr-admin', username: 'admin', role: 'admin', name: 'Admin' });
      const reviewerToken = createSessionToken({ id: 'usr-rev', username: 'reviewer', role: 'reviewer', name: 'Reviewer' });
      const superToken = createSessionToken({ id: 'usr-super', username: 'superadmin', role: 'super_admin', name: 'Super' });

      // Upload rejects PDF for gallery category
      const badPdfRes = makeRes();
      uploadHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: {
            fileName: 'notice.pdf',
            base64Data: Buffer.from('%PDF-1.4').toString('base64'),
            mimeType: 'application/pdf',
            category: 'gallery',
          },
        },
        badPdfRes
      );
      expect(badPdfRes.statusCode).toBe(400);
      expect(badPdfRes.body.error).toMatch(/images only/i);

      // Upload rejects fake PNG header
      const badSigRes = makeRes();
      uploadHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: {
            fileName: 'fake.png',
            base64Data: Buffer.from('not-actually-a-png-header-bytes').toString('base64'),
            mimeType: 'image/png',
            category: 'gallery',
          },
        },
        badSigRes
      );
      expect(badSigRes.statusCode).toBe(400);

      // Upload rejects > 5 MB PNG for gallery
      const oversizedBuf = Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]),
        Buffer.alloc(5 * 1024 * 1024 + 50),
      ]);
      const oversizedRes = makeRes();
      uploadHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: {
            fileName: 'huge.png',
            base64Data: oversizedBuf.toString('base64'),
            mimeType: 'image/png',
            category: 'gallery',
          },
        },
        oversizedRes
      );
      expect(oversizedRes.statusCode).toBe(400);
      expect(oversizedRes.body.error).toMatch(/5 MB/i);

      // Admin creates a PRIVATE photo; Reviewer creates a PUBLIC photo
      const adminPrivRes = makeRes();
      galleryHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: {
            title: { en: 'Confidential Cleanroom Calibration' },
            event: 'Internal Audit 2026',
            eventDate: '2026-12-01',
            centre: 'Pune',
            visibility: 'private',
            imageUrl: '/uploads/gallery/audit.jpg',
          },
        },
        adminPrivRes
      );
      expect(adminPrivRes.statusCode).toBe(201);
      const privId = adminPrivRes.body.item.id;

      const revPubRes = makeRes();
      galleryHandler(
        {
          method: 'POST',
          cookies: { cmet_admin_session: reviewerToken },
          headers: {},
          body: {
            title: { en: 'National Science Day Exhibition' },
            event: 'Science Day 2026',
            eventDate: '2026-12-05',
            centre: 'Hyderabad',
            visibility: 'public',
            imageUrl: '/uploads/gallery/science.jpg',
          },
        },
        revPubRes
      );
      expect(revPubRes.statusCode).toBe(201);

      // Public GET returns ONLY public photos (never private)
      const pubGetRes = makeRes();
      galleryHandler({ method: 'GET', cookies: {}, headers: {}, query: { scope: 'public' } }, pubGetRes);
      expect(pubGetRes.statusCode).toBe(200);
      expect(pubGetRes.body.items.length).toBe(1);
      expect(pubGetRes.body.items[0].event).toBe('Science Day 2026');

      // Admin manage GET sees own private + reviewer public
      const adminGetRes = makeRes();
      galleryHandler(
        { method: 'GET', cookies: { cmet_admin_session: adminToken }, headers: {}, query: { scope: 'manage' } },
        adminGetRes
      );
      expect(adminGetRes.body.items.length).toBe(2);

      // Super Admin CANNOT view or modify Admin's private photo
      const superGetRes = makeRes();
      galleryHandler(
        { method: 'GET', cookies: { cmet_admin_session: superToken }, headers: {}, query: { scope: 'manage' } },
        superGetRes
      );
      expect(superGetRes.body.items.some((x) => x.id === privId)).toBe(false);

      const superPatchPriv = makeRes();
      galleryHandler(
        {
          method: 'PATCH',
          cookies: { cmet_admin_session: superToken },
          headers: {},
          body: { id: privId, visibility: 'public' },
        },
        superPatchPriv
      );
      expect(superPatchPriv.statusCode).toBe(403);

      // Admin toggles own private photo to public -> now public GET sees both filtered by event
      const ownerPatchRes = makeRes();
      galleryHandler(
        {
          method: 'PATCH',
          cookies: { cmet_admin_session: adminToken },
          headers: {},
          body: { id: privId, visibility: 'public' },
        },
        ownerPatchRes
      );
      expect(ownerPatchRes.statusCode).toBe(200);

      const filteredGet = makeRes();
      galleryHandler(
        { method: 'GET', cookies: {}, headers: {}, query: { centre: 'Pune', event: 'Internal Audit 2026' } },
        filteredGet
      );
      expect(filteredGet.statusCode).toBe(200);
      expect(filteredGet.body.items.length).toBe(1);
      expect(filteredGet.body.items[0].id).toBe(privId);
    } finally {
      delete process.env.CMET_GALLERY_FILE;
      if (fs.existsSync(tmpGallery)) {
        fs.unlinkSync(tmpGallery);
      }
    }
  });
});
