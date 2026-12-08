/**
 * C-MET Data Client Layer
 * Supports localized { en, hi } resolution, live CMS JSON reading on server (so Admin Publish
 * updates public pages immediately), and safe static fallback for tests/Phase 5 backend swap.
 * @file lib/api/client.js
 */

import fs from 'fs';
import path from 'path';
import { sortAndMarkNewest } from '@/lib/cms/sort';

import announcementsData from '@/data/announcements.json';
import centresData from '@/data/centres.json';
import rndAreasData from '@/data/rnd-areas.json';
import directorMessageData from '@/data/director-message.json';
import tendersData from '@/data/tenders.json';
import jobsData from '@/data/jobs.json';
import footerLinksData from '@/data/footer-links.json';
import heroSlidesData from '@/data/hero-slides.json';
import aboutData from '@/data/about.json';
import visionMissionData from '@/data/vision-mission.json';
import organizationData from '@/data/organization.json';
import citizenCharterData from '@/data/citizen-charter.json';
import generalInfoData from '@/data/general-info.json';
import poshActData from '@/data/posh-act.json';
import publicGrievancesData from '@/data/public-grievances.json';
import websiteCertificationData from '@/data/website-certification.json';
import staffData from '@/data/staff.json';

import noticesData from '@/data/notices.json';
import projectsData from '@/data/projects.json';
import publicationsData from '@/data/publications.json';
import productsData from '@/data/products.json';
import downloadsData from '@/data/downloads.json';
import staffDirectoryData from '@/data/staff-directory.json';
import policiesData from '@/data/policies.json';
import servicesFacilitiesData from '@/data/services-facilities.json';

/** Runtime validation guard for arrays */
function ensureArray(data) {
  return Array.isArray(data) ? data : [];
}

/** Runtime validation guard for objects */
function ensureObject(data) {
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

/**
 * Reads live JSON file from disk when running on Node server so Admin CMS
 * edits and newly published items appear immediately without server restart.
 */
function readLiveJson(fileName, fallback) {
  if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test') {
    try {
      const target = path.join(process.cwd(), 'data', fileName);
      if (fs.existsSync(target)) {
        return JSON.parse(fs.readFileSync(target, 'utf-8'));
      }
    } catch {
      return fallback;
    }
  }
  return fallback;
}

/**
 * Unwraps { en, hi } bilingual fields recursively for a given locale ('en' | 'hi')
 */
export function localizeValue(value, locale = 'en') {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => localizeValue(item, locale));
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value);
    if (
      (keys.includes('en') || keys.includes('hi')) &&
      keys.every((k) => k === 'en' || k === 'hi')
    ) {
      return value[locale] || value.en || value.hi || '';
    }
    const out = {};
    for (const k of keys) {
      out[k] = localizeValue(value[k], locale);
    }
    return out;
  }
  return value;
}

function isPubliclyVisible(item, workflowMode = 'published') {
  const wf = item.workflowStatus || 'published';
  if (workflowMode === 'archived') return wf === 'archived' || item.status === 'archived';
  if (workflowMode === 'all_public') return wf === 'published' || wf === 'archived';
  return wf === 'published';
}

/* ========================= EXISTING & HOME APIS ========================= */

export async function getAnnouncements(locale = 'en') {
  const liveNotices = sortAndMarkNewest(
    ensureArray(readLiveJson('notices.json', noticesData)).filter((n) =>
      isPubliclyVisible(n, 'published')
    )
  );
  const seed = ensureArray(readLiveJson('announcements.json', announcementsData));
  const fromNotices = liveNotices.slice(0, 6).map((n) => ({
    id: n.id,
    title: localizeValue(n.title, locale),
    category: n.type ? n.type.toUpperCase() : 'NOTICE',
    publishDate: n.publishedOn,
    expiryDate: n.closingOn || null,
    linkUrl:
      n.type === 'tender'
        ? `/tenders/${n.slug}`
        : n.type === 'job'
          ? `/jobs/${n.slug}`
          : n.type === 'eoi'
            ? `/expression-of-interest/${n.slug}`
            : n.type === 'rfp'
              ? `/rfp/${n.slug}`
              : '/archive/circulars',
    isNew: true,
    isUrgent: n.type === 'tender' || n.type === 'job',
    centre: n.centre,
  }));
  const localizedSeed = localizeValue(seed, locale);
  const merged = [...fromNotices, ...localizedSeed];
  const seen = new Set();
  return merged.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export async function getUrgentAnnouncements(locale = 'en') {
  const all = await getAnnouncements(locale);
  return all.filter((item) => item.isUrgent || item.isNew);
}

export async function getCentres(locale = 'en') {
  return localizeValue(ensureArray(readLiveJson('centres.json', centresData)), locale);
}

export async function getCentreById(id, locale = 'en') {
  const centres = await getCentres(locale);
  return centres.find((c) => c.id.toLowerCase() === String(id).toLowerCase()) || null;
}

export async function getResearchAreas(locale = 'en') {
  return localizeValue(ensureArray(readLiveJson('rnd-areas.json', rndAreasData)), locale);
}

export async function getResearchAreaById(id, locale = 'en') {
  const areas = await getResearchAreas(locale);
  return areas.find((a) => a.id.toLowerCase() === String(id).toLowerCase()) || null;
}

export async function getDirectorMessage(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('director-message.json', directorMessageData)), locale);
}

export async function getTenders(status, locale = 'en') {
  const legacy = ensureArray(tendersData);
  const rawCms = ensureArray(readLiveJson('notices.json', noticesData)).filter(
    (n) => n.type === 'tender' && isPubliclyVisible(n, 'all_public')
  );
  const sortedCms = sortAndMarkNewest(rawCms);
  const cmsTenders = sortedCms.map((n) => ({
    id: n.id,
    slug: n.slug,
    tenderNo: n.refNo || n.id,
    title: localizeValue(n.title, locale),
    description: localizeValue(n.summary || n.description || n.title, locale),
    centre: n.centre || 'Pune',
    publishDate: n.publishedOn,
    closingDate: n.closingOn || 'Open',
    status: n.status === 'archived' || n.workflowStatus === 'archived' ? 'Closed' : 'Active',
    isNew: Boolean(n.isNew),
    documents: (n.files || []).map((f) => ({
      fileName: f.name,
      fileUrl: f.url,
      fileSize: f.sizeKb ? `${Math.round(f.sizeKb)} KB` : 'PDF',
      docType: 'Tender Document',
    })),
  }));

  const combined = cmsTenders.length > 0 ? cmsTenders : sortAndMarkNewest(legacy);
  if (!status) return combined;
  return combined.filter((t) => String(t.status).toLowerCase() === String(status).toLowerCase());
}

export async function getJobs(activeOnly = false, locale = 'en') {
  const legacy = ensureArray(jobsData);
  const rawCms = ensureArray(readLiveJson('notices.json', noticesData)).filter(
    (n) => n.type === 'job' && isPubliclyVisible(n, 'all_public')
  );
  const sortedCms = sortAndMarkNewest(rawCms);
  const cmsJobs = sortedCms.map((n) => ({
    id: n.id,
    slug: n.slug,
    advtNo: n.refNo || n.id,
    postName: localizeValue(n.title, locale),
    centre: n.centre || 'Pune',
    vacancies: n.vacancies || 1,
    employmentType: n.employmentType || 'Contractual / Project',
    publishDate: n.publishedOn,
    lastDate: n.closingOn || 'Open',
    detailedAdvtPdf: n.files?.[0]?.url || '/jobs',
    isActive: n.workflowStatus === 'published' && n.status !== 'closed' && n.status !== 'archived',
    isNew: Boolean(n.isNew),
  }));

  const combined = cmsJobs.length > 0 ? cmsJobs : sortAndMarkNewest(legacy);
  if (!activeOnly) return combined;
  return combined.filter((j) => j.isActive);
}

export async function getFooterData(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('footer-links.json', footerLinksData)), locale);
}

export async function getHeroSlides(locale = 'en') {
  return localizeValue(ensureArray(readLiveJson('hero-slides.json', heroSlidesData)), locale);
}

/* ========================= STATIC PAGE CONTENT APIS ========================= */

export async function getAboutContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('about.json', aboutData)), locale);
}

export async function getVisionMissionContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('vision-mission.json', visionMissionData)), locale);
}

export async function getOrganizationContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('organization.json', organizationData)), locale);
}

export async function getCitizenCharterContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('citizen-charter.json', citizenCharterData)), locale);
}

export async function getGeneralInfoContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('general-info.json', generalInfoData)), locale);
}

export async function getPoshActContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('posh-act.json', poshActData)), locale);
}

export async function getPublicGrievancesContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('public-grievances.json', publicGrievancesData)), locale);
}

export async function getWebsiteCertificationContent(locale = 'en') {
  return localizeValue(ensureObject(readLiveJson('website-certification.json', websiteCertificationData)), locale);
}

export async function getStaffDirectoryContent(locale = 'en') {
  const legacy = localizeValue(ensureObject(readLiveJson('staff.json', staffData)), locale);
  const liveFlat = ensureArray(readLiveJson('staff-directory.json', staffDirectoryData)).filter((s) =>
    isPubliclyVisible(s, 'published')
  );
  if (liveFlat.length === 0) return legacy;

  const centreOrder = [
    { id: 'headquarters', name: locale === 'hi' ? 'मुख्यालय (Head Quarter)' : 'Head Quarter' },
    { id: 'pune', name: locale === 'hi' ? 'पुणे प्रयोगशाला' : 'Pune Laboratory' },
    { id: 'hyderabad', name: locale === 'hi' ? 'हैदराबाद प्रयोगशाला' : 'Hyderabad Laboratory' },
    { id: 'thrissur', name: locale === 'hi' ? 'त्रिशूर प्रयोगशाला' : 'Thrissur Laboratory' },
  ];

  const centres = centreOrder.map((cMeta) => {
    const members = liveFlat.filter((m) => m.centreId === cMeta.id);
    const sci = members.filter((m) => m.category === 'Scientific & Technical');
    const adm = members.filter((m) => m.category !== 'Scientific & Technical');
    const groups = [];
    if (sci.length > 0) {
      groups.push({
        groupName: locale === 'hi' ? 'वैज्ञानिक एवं तकनीकी कार्मिक' : 'Scientific & Technical Staff',
        count: sci.length,
        members: sci,
      });
    }
    if (adm.length > 0) {
      groups.push({
        groupName: locale === 'hi' ? 'प्रशासनिक एवं सहायक कार्मिक' : 'Administrative & Support Staff',
        count: adm.length,
        members: adm,
      });
    }
    return { id: cMeta.id, name: cMeta.name, groups };
  });

  return {
    ...legacy,
    title: locale === 'hi' ? 'जनशक्ति / कार्मिक निर्देशिका' : legacy.title || 'Manpower',
    subtitle:
      locale === 'hi'
        ? 'सी-मेट में वैज्ञानिक, तकनीकी एवं प्रशासनिक कार्मिक'
        : legacy.subtitle,
    centres,
  };
}

/* ========================= DYNAMIC CMS LISTING & DETAIL APIS ========================= */

export async function getNotices({ type, workflowMode = 'published', locale = 'en' } = {}) {
  const all = ensureArray(readLiveJson('notices.json', noticesData)).filter(
    (n) => (!type || n.type === type) && isPubliclyVisible(n, workflowMode)
  );
  return sortAndMarkNewest(all).map((n) => localizeValue(n, locale));
}

export async function getNoticeBySlug(slug, locale = 'en') {
  const all = ensureArray(readLiveJson('notices.json', noticesData));
  const match = all.find(
    (n) =>
      n.slug === slug &&
      (n.workflowStatus === 'published' || n.workflowStatus === 'archived' || !n.workflowStatus)
  );
  return match ? localizeValue(match, locale) : null;
}

export async function getProjects({ status, locale = 'en' } = {}) {
  const all = ensureArray(readLiveJson('projects.json', projectsData)).filter(
    (p) =>
      isPubliclyVisible(p, 'published') &&
      (!status || String(p.status).toLowerCase() === String(status).toLowerCase())
  );
  return sortAndMarkNewest(all).map((p) => localizeValue(p, locale));
}

export async function getProjectBySlug(slug, locale = 'en') {
  const all = ensureArray(readLiveJson('projects.json', projectsData));
  const match = all.find((p) => p.slug === slug && isPubliclyVisible(p, 'published'));
  return match ? localizeValue(match, locale) : null;
}

export async function getPublications({ kind, locale = 'en' } = {}) {
  const all = ensureArray(readLiveJson('publications.json', publicationsData)).filter(
    (p) => isPubliclyVisible(p, 'published') && (!kind || p.kind === kind)
  );
  return sortAndMarkNewest(all).map((p) => localizeValue(p, locale));
}

export async function getProducts(locale = 'en') {
  const all = ensureArray(readLiveJson('products.json', productsData)).filter((p) =>
    isPubliclyVisible(p, 'published')
  );
  return sortAndMarkNewest(all).map((p) => localizeValue(p, locale));
}

export async function getProductBySlug(slug, locale = 'en') {
  const all = ensureArray(readLiveJson('products.json', productsData));
  const match = all.find((p) => p.slug === slug && isPubliclyVisible(p, 'published'));
  return match ? localizeValue(match, locale) : null;
}

export async function getDownloads(locale = 'en') {
  const all = ensureArray(readLiveJson('downloads.json', downloadsData)).filter((d) =>
    isPubliclyVisible(d, 'published')
  );
  return sortAndMarkNewest(all).map((d) => localizeValue(d, locale));
}

export async function getManpowerList(locale = 'en') {
  const all = ensureArray(readLiveJson('staff-directory.json', staffDirectoryData));
  return all.filter((s) => isPubliclyVisible(s, 'published')).map((s) => localizeValue(s, locale));
}

export async function getPolicyContent(slug, locale = 'en') {
  const all = ensureObject(readLiveJson('policies.json', policiesData));
  const entry = all[slug];
  return entry ? localizeValue(entry, locale) : null;
}

export async function getServiceFacilityBySlug(group, slug, locale = 'en') {
  const all = ensureObject(readLiveJson('services-facilities.json', servicesFacilitiesData));
  const section = ensureObject(all[group]);
  const entry = section[slug];
  return entry ? localizeValue(entry, locale) : null;
}
