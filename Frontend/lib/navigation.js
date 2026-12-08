/**
 * Single Source of Truth for C-MET Navigation, Sidebars, Footer Links, and Route Map
 * Aligned with all 24 Static + 17 Dynamic pages & GIGW 3.0 compliance.
 * @file lib/navigation.js
 */

/**
 * Primary Header MegaMenu & Mobile Drawer structure
 * @param {Function} t - i18next translation function
 */
export function getMainNav(t) {
  return [
    {
      key: 'home',
      title: t('nav.home'),
      href: '/',
    },
    {
      key: 'about',
      title: t('nav.about'),
      href: '/about',
      children: [
        { title: t('nav.aboutOverview'), href: '/about' },
        { title: t('nav.centres'), href: '/about/centres' },
        { title: t('nav.visionMission'), href: '/about/vision-mission' },
        { title: t('nav.organizationChart'), href: '/about/organisation-chart' },
        { title: t('nav.generalInfo'), href: '/about/general-information' },
        { title: t('nav.staff'), href: '/about/manpower' },
        { title: t('nav.citizenCharter'), href: '/about/citizen-charter' },
        { title: t('nav.poshAct'), href: '/about/posh' },
        { title: t('nav.publicGrievances'), href: '/about/public-grievance' },
        { title: t('nav.rtiInfo'), href: '/about/rti' },
        { title: t('nav.websiteCertification'), href: '/about/website-certification' },
        { title: t('nav.photoGallery'), href: '/gallery' },
        { title: t('nav.downloads'), href: '/downloads' },
      ],
    },
    {
      key: 'research',
      title: t('nav.research'),
      href: '/research/integrated-electronic-packages',
      children: [
        { title: t('nav.rdPackaging'), href: '/research/integrated-electronic-packages' },
        { title: t('nav.rdEwaste'), href: '/research/e-waste-rohs' },
        { title: t('nav.rdNanomaterials'), href: '/research/nanomaterials-devices' },
        { title: t('nav.rdEnergy'), href: '/research/renewable-energy-materials' },
        { title: t('nav.rdPurity'), href: '/research/ultra-high-purity-materials' },
      ],
    },
    {
      key: 'services',
      title: t('nav.services'),
      href: '/services/rohs',
      children: [
        { title: t('nav.analysisServices'), href: '/services/analysis' },
        { title: t('nav.consultancyServices'), href: '/services/consultancy' },
        { title: t('nav.rohsServices'), href: '/services/rohs' },
        { title: t('nav.saifServices'), href: '/services/analytical-instruments' },
        { title: t('nav.technologyServices'), href: '/services/technology' },
      ],
    },
    {
      key: 'facilities',
      title: t('nav.facilities'),
      href: '/facilities/cmet',
      children: [
        { title: t('nav.cmetFacilities'), href: '/facilities/cmet' },
        { title: t('nav.ltccTech'), href: '/facilities/low-temperature' },
        { title: t('nav.microwaveSubstrates'), href: '/facilities/microwave-substrates' },
      ],
    },
    {
      key: 'projects',
      title: t('nav.publications'),
      href: '/publications',
      children: [
        { title: t('nav.publications'), href: '/publications' },
        { title: t('nav.allProjects'), href: '/projects' },
        { title: t('nav.ongoingProjects'), href: '/projects/ongoing' },
        { title: t('nav.completedProjects'), href: '/projects/completed' },
        { title: t('nav.productsList'), href: '/products' },
      ],
    },
    {
      key: 'jobs',
      title: t('nav.jobs'),
      href: '/jobs',
      children: [
        { title: t('nav.activeJobs'), href: '/jobs' },
        { title: t('nav.internships'), href: '/jobs/internships' },
        { title: t('nav.selectedCandidates'), href: '/jobs/selected' },
        { title: t('nav.jobsArchival'), href: '/archive/jobs' },
      ],
    },
    {
      key: 'tenders',
      title: t('nav.tenders'),
      href: '/tenders',
      children: [
        { title: t('nav.activeTenders'), href: '/tenders' },
        { title: t('nav.eoi'), href: '/expression-of-interest' },
        { title: t('nav.rfp'), href: '/rfp' },
        { title: t('nav.tendersArchival'), href: '/archive/tenders' },
        { title: t('nav.circularsArchival'), href: '/archive/circulars' },
        { title: t('nav.deputationsArchival'), href: '/archive/deputations' },
      ],
    },
    {
      key: 'contact',
      title: t('nav.contact'),
      href: '/contact',
    },
  ];
}

/**
 * Contextual Sidebar Navigation helper for Template B & C pages
 * @param {string} sectionKey - 'about' | 'research' | 'services' | 'facilities' | 'projects' | 'jobs' | 'tenders'
 * @param {string} activeHref - Active page href
 * @param {Function} t - i18next translation function
 */
export function getSidebarNav(sectionKey, activeHref, t) {
  const nav = getMainNav(t);
  const group = nav.find((item) => item.key === sectionKey);
  if (!group || !group.children) return [];
  return group.children.map((child) => ({
    label: child.title,
    href: child.href,
    active: child.href === activeHref,
  }));
}

/**
 * Bilingual Footer Link Collections
 * @param {Function} t - i18next translation function
 * @param {string} locale - 'en' | 'hi'
 */
export function getFooterCollections(t, locale = 'en') {
  const isHi = locale === 'hi';

  return {
    explore: [
      { title: t('nav.aboutOverview'), href: '/about' },
      { title: t('nav.centres'), href: '/about/centres' },
      { title: t('nav.photoGallery'), href: '/gallery' },
      { title: t('nav.activeJobs'), href: '/jobs' },
      { title: t('nav.activeTenders'), href: '/tenders' },
      { title: t('nav.rtiInfo'), href: '/about/rti' },
      { title: t('nav.publicGrievances'), href: '/about/public-grievance' },
      { title: t('nav.adminPortal'), href: '/admin' },
    ],
    policies: [
      { title: isHi ? 'वेबसाइट नीतियां' : 'Website Policies', href: '/policies' },
      { title: isHi ? 'गोपनीयता नीति' : 'Privacy Policy', href: '/privacy-policy' },
      { title: isHi ? 'नियम एवं शर्तें' : 'Terms and Conditions', href: '/terms' },
      { title: isHi ? 'अस्वीकरण' : 'Disclaimer', href: '/disclaimer' },
      { title: isHi ? 'सुगम्यता वक्तव्य' : 'Accessibility Statement', href: '/accessibility' },
      { title: isHi ? 'साइटमैप' : 'Sitemap', href: '/sitemap' },
      { title: isHi ? 'सहायता' : 'Help', href: '/help' },
      { title: isHi ? 'प्रतिक्रिया' : 'Feedback', href: '/contact#inquiry-form' },
    ],
    usefulLinks: [
      {
        title: isHi ? 'इलेक्ट्रॉनिक्स और आईटी मंत्रालय (MeitY)' : 'Ministry of Electronics & IT (MeitY)',
        href: 'https://www.meity.gov.in/',
        external: true,
      },
      {
        title: isHi ? 'भारत का राष्ट्रीय पोर्टल (india.gov.in)' : 'National Portal of India (india.gov.in)',
        href: 'https://www.india.gov.in/',
        external: true,
      },
      {
        title: isHi ? 'मेरी सरकार (mygov.in)' : 'MyGov Citizen Engagement (mygov.in)',
        href: 'https://www.mygov.in/',
        external: true,
      },
      {
        title: isHi ? 'सीपीग्राम्स (लोक शिकायत पोर्टल)' : 'CPGRAMS Public Grievances (pgportal.gov.in)',
        href: 'https://pgportal.gov.in/',
        external: true,
      },
      {
        title: isHi ? 'आरटीआई ऑनलाइन (rtionline.gov.in)' : 'RTI Online (rtionline.gov.in)',
        href: 'https://rtionline.gov.in/',
        external: true,
      },
      {
        title: isHi ? 'केंद्रीय सतर्कता आयोग (CVC)' : 'Central Vigilance Commission (cvc.gov.in)',
        href: 'https://portal.cvc.gov.in/',
        external: true,
      },
      {
        title: isHi ? 'इंडिया कोड (indiacode.nic.in)' : 'India Code (indiacode.nic.in)',
        href: 'https://www.indiacode.nic.in/',
        external: true,
      },
    ],
  };
}

/**
 * Full Static & Dynamic Route Registry for Sitemap and Search Index Generation
 */
export const ALL_PORTAL_ROUTES = [
  { path: '', type: 'static', priority: '1.0', changefreq: 'daily' },
  { path: '/about', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/about/centres', type: 'static', priority: '0.9', changefreq: 'weekly' },
  { path: '/centres/pune', type: 'detail', priority: '0.8', changefreq: 'weekly' },
  { path: '/centres/hyderabad', type: 'detail', priority: '0.8', changefreq: 'weekly' },
  { path: '/centres/thrissur', type: 'detail', priority: '0.8', changefreq: 'weekly' },
  { path: '/about/general-information', type: 'static', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/organisation-chart', type: 'static', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/public-grievance', type: 'static', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/website-certification', type: 'static', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/citizen-charter', type: 'static', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/posh', type: 'static', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/rti', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/about/vision-mission', type: 'static', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/manpower', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/research/e-waste-rohs', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/research/integrated-electronic-packages', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/research/nanomaterials-devices', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/research/renewable-energy-materials', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/research/ultra-high-purity-materials', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/analysis', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/consultancy', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/rohs', type: 'static', priority: '0.9', changefreq: 'weekly' },
  { path: '/services/analytical-instruments', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/technology', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/cmet', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/low-temperature', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/microwave-substrates', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/contact', type: 'static', priority: '0.8', changefreq: 'monthly' },
  { path: '/tenders', type: 'dynamic', priority: '0.9', changefreq: 'daily' },
  { path: '/downloads', type: 'dynamic', priority: '0.7', changefreq: 'weekly' },
  { path: '/expression-of-interest', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/rfp', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/projects', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/projects/completed', type: 'dynamic', priority: '0.7', changefreq: 'monthly' },
  { path: '/projects/ongoing', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/products', type: 'dynamic', priority: '0.8', changefreq: 'monthly' },
  { path: '/publications', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/jobs', type: 'dynamic', priority: '0.9', changefreq: 'daily' },
  { path: '/jobs/internships', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/jobs/selected', type: 'dynamic', priority: '0.8', changefreq: 'weekly' },
  { path: '/archive/jobs', type: 'dynamic', priority: '0.6', changefreq: 'monthly' },
  { path: '/archive/tenders', type: 'dynamic', priority: '0.6', changefreq: 'monthly' },
  { path: '/archive/circulars', type: 'dynamic', priority: '0.6', changefreq: 'monthly' },
  { path: '/archive/deputations', type: 'dynamic', priority: '0.6', changefreq: 'monthly' },
  { path: '/search', type: 'static', priority: '0.7', changefreq: 'weekly' },
  { path: '/policies', type: 'static', priority: '0.5', changefreq: 'yearly' },
  { path: '/privacy-policy', type: 'static', priority: '0.5', changefreq: 'yearly' },
  { path: '/terms', type: 'static', priority: '0.5', changefreq: 'yearly' },
  { path: '/disclaimer', type: 'static', priority: '0.5', changefreq: 'yearly' },
  { path: '/accessibility', type: 'static', priority: '0.6', changefreq: 'yearly' },
  { path: '/sitemap', type: 'static', priority: '0.6', changefreq: 'monthly' },
  { path: '/help', type: 'static', priority: '0.5', changefreq: 'yearly' },
];
