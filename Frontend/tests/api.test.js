import {
  getAnnouncements,
  getUrgentAnnouncements,
  getCentres,
  getCentreById,
  getResearchAreas,
  getResearchAreaById,
  getDirectorMessage,
  getTenders,
  getJobs,
  getFooterData,
} from '@/lib/api';

describe('C-MET Data API Client', () => {
  test('fetches announcements and urgent notices', async () => {
    const all = await getAnnouncements();
    expect(Array.isArray(all)).toBe(true);
    expect(all.length).toBeGreaterThan(0);

    const urgent = await getUrgentAnnouncements();
    expect(Array.isArray(urgent)).toBe(true);
    expect(urgent.every((a) => a.isUrgent || a.isNew)).toBe(true);
  });

  test('fetches all 3 centres and single centre by id', async () => {
    const centres = await getCentres();
    expect(centres.length).toBe(3);

    const pune = await getCentreById('pune');
    expect(pune).not.toBeNull();
    expect(pune.name).toContain('Pune');

    const invalid = await getCentreById('non-existent');
    expect(invalid).toBeNull();
  });

  test('fetches R&D thrust areas', async () => {
    const areas = await getResearchAreas();
    expect(areas.length).toBe(6);

    const packaging = await getResearchAreaById('electronic-packaging');
    expect(packaging).not.toBeNull();
    expect(packaging.title).toContain('Packaging');
  });

  test('fetches director message', async () => {
    const dg = await getDirectorMessage();
    expect(dg.name).toBe('Dr. R. Ratheesh');
    expect(dg.designation).toBe('Director General');
  });

  test('fetches tenders and jobs with filters', async () => {
    const allTenders = await getTenders();
    expect(allTenders.length).toBeGreaterThan(0);

    const activeTenders = await getTenders('Active');
    expect(activeTenders.every((t) => t.status === 'Active')).toBe(true);

    const activeJobs = await getJobs(true);
    expect(activeJobs.every((j) => j.isActive)).toBe(true);
  });

  test('fetches complete footer data collections', async () => {
    const footer = await getFooterData();
    expect(footer.explore.length).toBeGreaterThan(0);
    expect(footer.policies.length).toBeGreaterThan(0);
    expect(footer.usefulLinks.length).toBeGreaterThan(0);
    expect(footer.contact.phone).toBeDefined();
  });
});
