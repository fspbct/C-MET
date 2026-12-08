#!/usr/bin/env node
/**
 * scripts/build-search-index.js
 * Generates public/search-index.json for client-side Fuse.js typo-tolerant search.
 * Indexes all core pages, announcements, tenders, jobs, R&D areas, facilities, and centres in en & hi.
 * Search weights: title (0.5) > keywords (0.3) > body (0.2)
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DRAFTS_DIR = path.join(DATA_DIR, '_drafts');
const OUT_PATH = path.join(ROOT_DIR, 'public', 'search-index.json');

function safeReadJson(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  } catch (err) {
    console.warn(`Warning: Could not read ${filePath}:`, err.message);
  }
  return null;
}

function buildIndex() {
  const items = [];

  // 1. Centres (data/centres.json)
  const centres = safeReadJson(path.join(DATA_DIR, 'centres.json')) || [];
  const centresHiDraft =
    safeReadJson(path.join(DRAFTS_DIR, 'centres-hi.draft.json'))?.translatedData || [];

  centres.forEach((centre, idx) => {
    // English
    items.push({
      id: `centre-${centre.id}-en`,
      title: centre.name,
      section: 'Centres',
      keywords: [
        centre.shortName,
        centre.role,
        centre.id,
        ...(centre.coreThrustAreas || []),
        ...(centre.majorFacilities || []),
        centre.contact?.city || centre.id,
      ].join(', '),
      body: `${centre.overview} Head: ${centre.centreHead}. Facilities: ${(centre.majorFacilities || []).join(', ')}. Contact: ${centre.contact?.address}`,
      url: `/centres/${centre.id}`,
      locale: 'en',
    });

    // Hindi
    const hiDraft = centresHiDraft[idx] || {};
    items.push({
      id: `centre-${centre.id}-hi`,
      title: hiDraft.name || `${centre.name} (सी-मेट)`,
      section: 'Centres',
      keywords: [
        hiDraft.shortName || centre.shortName,
        hiDraft.role || centre.role,
        centre.id,
        ...(hiDraft.coreThrustAreas || centre.coreThrustAreas || []),
        ...(hiDraft.majorFacilities || centre.majorFacilities || []),
      ].join(', '),
      body: `${hiDraft.overview || centre.overview} प्रमुख: ${hiDraft.centreHead || centre.centreHead}`,
      url: `/centres/${centre.id}`,
      locale: 'hi',
    });
  });

  // 2. R&D Areas (data/rnd-areas.json)
  const rndAreas = safeReadJson(path.join(DATA_DIR, 'rnd-areas.json')) || [];
  const rndHiDraft =
    safeReadJson(path.join(DRAFTS_DIR, 'rnd-areas-hi.draft.json'))?.translatedData || [];

  rndAreas.forEach((area, idx) => {
    items.push({
      id: `rnd-${area.id}-en`,
      title: area.title,
      section: 'Research',
      keywords: [
        area.shortTitle,
        ...(area.associatedCentres || []),
        ...(area.keyCapabilities || []),
        'R&D',
        'materials',
        'technology',
      ].join(', '),
      body: `${area.summary} ${area.detailedDescription} Capabilities: ${(area.keyCapabilities || []).join('; ')}`,
      url: `/research/${area.id}`,
      locale: 'en',
    });

    const hiDraft = rndHiDraft[idx] || {};
    items.push({
      id: `rnd-${area.id}-hi`,
      title: hiDraft.title || area.title,
      section: 'Research',
      keywords: [
        hiDraft.shortTitle || area.shortTitle,
        ...(area.associatedCentres || []),
        ...(hiDraft.keyCapabilities || area.keyCapabilities || []),
        'अनुसंधान',
        'प्रौद्योगिकी',
        'सामग्री',
      ].join(', '),
      body: `${hiDraft.summary || area.summary} ${hiDraft.detailedDescription || area.detailedDescription}`,
      url: `/research/${area.id}`,
      locale: 'hi',
    });
  });

  // 3. Announcements & Notices (data/announcements.json)
  const notices = safeReadJson(path.join(DATA_DIR, 'announcements.json')) || [];
  const noticesHiDraft =
    safeReadJson(path.join(DRAFTS_DIR, 'announcements-hi.draft.json'))?.translatedData || [];

  notices.forEach((notice, idx) => {
    items.push({
      id: `notice-${notice.id}-en`,
      title: notice.title,
      section: 'Notices',
      keywords: [notice.category, notice.centre, 'Notice', 'Announcement', notice.publishDate].join(
        ', '
      ),
      body: `${notice.title}. Category: ${notice.category}, Centre: ${notice.centre}, Published: ${notice.publishDate}`,
      url: notice.linkUrl || '/announcements',
      locale: 'en',
    });

    const hiDraft = noticesHiDraft[idx] || {};
    items.push({
      id: `notice-${notice.id}-hi`,
      title: hiDraft.title || notice.title,
      section: 'Notices',
      keywords: [notice.category, notice.centre, 'सूचना', 'घोषणा', notice.publishDate].join(', '),
      body: `${hiDraft.title || notice.title}. श्रेणी: ${notice.category}, केंद्र: ${notice.centre}`,
      url: notice.linkUrl || '/announcements',
      locale: 'hi',
    });
  });

  // 4. Tenders (data/tenders.json)
  const tenders = safeReadJson(path.join(DATA_DIR, 'tenders.json')) || [];
  tenders.forEach((tender) => {
    items.push({
      id: `tender-${tender.id}-en`,
      title: `${tender.tenderNo}: ${tender.title}`,
      section: 'Tenders',
      keywords: [
        tender.tenderNo,
        tender.centre,
        tender.status,
        'Tender',
        'Procurement',
        'Bidding',
        'RFP',
        'EOI',
      ].join(', '),
      body: `${tender.description} Closing Date: ${tender.closingDate}. Centre: ${tender.centre}. Status: ${tender.status}`,
      url: `/tenders#${encodeURIComponent(tender.tenderNo)}`,
      locale: 'en',
    });

    items.push({
      id: `tender-${tender.id}-hi`,
      title: `निविदा ${tender.tenderNo}: ${tender.title}`,
      section: 'Tenders',
      keywords: [tender.tenderNo, tender.centre, tender.status, 'निविदा', 'खरीद', 'प्रस्ताव'].join(
        ', '
      ),
      body: `${tender.description} अंतिम तिथि: ${tender.closingDate}. केंद्र: ${tender.centre}`,
      url: `/tenders#${encodeURIComponent(tender.tenderNo)}`,
      locale: 'hi',
    });
  });

  // 5. Careers & Recruitment (data/jobs.json)
  const jobs = safeReadJson(path.join(DATA_DIR, 'jobs.json')) || [];
  jobs.forEach((job) => {
    items.push({
      id: `job-${job.id}-en`,
      title: `${job.postName} (${job.advtNo})`,
      section: 'Careers',
      keywords: [
        job.advtNo,
        job.centre,
        job.employmentType,
        'Job',
        'Recruitment',
        'Walk-in Interview',
        'Vacancy',
      ].join(', '),
      body: `${job.postName}. Advt No: ${job.advtNo}. Centre: ${job.centre}. Type: ${job.employmentType}. Venue: ${job.interviewVenue || 'C-MET Campus'}`,
      url: job.screenedListUrl || '/jobs',
      locale: 'en',
    });

    items.push({
      id: `job-${job.id}-hi`,
      title: `${job.postName} (विज्ञापन संख्या: ${job.advtNo})`,
      section: 'Careers',
      keywords: [
        job.advtNo,
        job.centre,
        job.employmentType,
        'करियर',
        'भर्ती',
        'साक्षात्कार',
        'रिक्तियां',
      ].join(', '),
      body: `${job.postName}. विज्ञापन: ${job.advtNo}. केंद्र: ${job.centre}. प्रकार: ${job.employmentType}`,
      url: job.screenedListUrl || '/jobs',
      locale: 'hi',
    });
  });

  // 6. Director's Message (data/director-message.json)
  const dm = safeReadJson(path.join(DATA_DIR, 'director-message.json'));
  const dmHiDraft = safeReadJson(
    path.join(DRAFTS_DIR, 'director-message-hi.draft.json')
  )?.translatedData;
  if (dm) {
    items.push({
      id: 'director-message-en',
      title: 'Message from the Director General',
      section: 'About',
      keywords: [
        dm.name,
        dm.designation,
        'Leadership',
        'Director General',
        'Vision',
        'Director',
        'About C-MET',
      ].join(', '),
      body: `${dm.greeting}. ${(dm.bodyParagraphs || []).join(' ')} - ${dm.signoff}`,
      url: '/about',
      locale: 'en',
    });

    if (dmHiDraft) {
      items.push({
        id: 'director-message-hi',
        title: 'महानिदेशक का संदेश',
        section: 'About',
        keywords: [
          dmHiDraft.name || dm.name,
          'महानिदेशक',
          'नेतृत्व',
          'सी-मेट संदेश',
          'दृष्टि',
        ].join(', '),
        body: `${dmHiDraft.greeting || dm.greeting}. ${(dmHiDraft.bodyParagraphs || dm.bodyParagraphs || []).join(' ')}`,
        url: '/about',
        locale: 'hi',
      });
    }
  }

  // 7. Core Static Pages & Services (docs/sitemap.md)
  const staticPages = [
    {
      titleEn: 'About C-MET - Overview & Mandate',
      titleHi: 'सी-मेट के बारे में - अवलोकन एवं अधिदेश',
      section: 'About',
      keywordsEn: 'About, Mandate, History, MeitY, autonomous scientific society, established 1990',
      keywordsHi: 'परिचय, इतिहास, अधिदेश, इलेक्ट्रॉनिकी सामग्री',
      bodyEn:
        'Centre for Materials for Electronics Technology (C-MET) is an autonomous scientific society under the Ministry of Electronics and Information Technology (MeitY), Government of India, established in 1990.',
      bodyHi:
        'इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र (सी-मेट) इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय, भारत सरकार के अंतर्गत 1990 में स्थापित एक स्वायत्त वैज्ञानिक संस्था है।',
      url: '/about',
    },
    {
      titleEn: 'Vision & Mission',
      titleHi: 'दृष्टि और लक्ष्य (Vision & Mission)',
      section: 'About',
      keywordsEn:
        'Vision, Mission, Core values, mandate, strategic electronic materials, self-reliance',
      keywordsHi: 'दृष्टि, लक्ष्य, उद्देश्य, आत्मनिर्भरता',
      bodyEn:
        "To foster nation's self-reliance in the domain of electronic materials through world-class research, pilot-scale technology demonstration, and industry incubation.",
      bodyHi:
        'विश्वस्तरीय अनुसंधान, पायलट-स्तरीय प्रौद्योगिकी प्रदर्शन और औद्योगिक ऊष्मायन के माध्यम से इलेक्ट्रॉनिक सामग्रियों में देश की आत्मनिर्भरता को बढ़ावा देना।',
      url: '/about/vision-mission',
    },
    {
      titleEn: 'Organization Chart & Leadership',
      titleHi: 'संगठन चार्ट एवं नेतृत्व संरचना',
      section: 'About',
      keywordsEn:
        'Organization Chart, Leadership, Governing Council, Director General, Scientists, Hierarchy',
      keywordsHi: 'संगठन संरचना, शासी निकाय, महानिदेशक',
      bodyEn:
        'C-MET is governed by a Governing Council headed by the Secretary, MeitY, Govt. of India, with executive management led by the Director General.',
      bodyHi:
        'सी-मेट का संचालन सचिव, इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय की अध्यक्षता में शासी परिषद द्वारा किया जाता है।',
      url: '/about/organization',
    },
    {
      titleEn: 'Citizen Charter (CCC)',
      titleHi: 'नागरिक अधिकार पत्र (Citizen Charter)',
      section: 'About',
      keywordsEn:
        'Citizen Charter, CCC, mandate, vision, mission, objectives, functions, electronics materials',
      keywordsHi: 'नागरिक अधिकार पत्र, विजन, मिशन, उद्देश्य, कार्य',
      bodyEn:
        'Client’s/Citizen Charter of C-MET: vision, mission, objectives, pilot-plant scale technology development, analytical facilities, and functions.',
      bodyHi:
        'सी-मेट का नागरिक अधिकार पत्र: दृष्टिकोण, लक्ष्य, उद्देश्य, पायलट-प्लांट स्तर पर प्रौद्योगिकी विकास और विश्लेषणात्मक सुविधाएं।',
      url: '/about/citizen-charter',
    },
    {
      titleEn: 'General Information & Designated Officers',
      titleHi: 'सामान्य जानकारी एवं नामित अधिकारी',
      section: 'About',
      keywordsEn:
        'General Information, Public Grievance Officer, Staff Grievance Officer, Liaison Officers, PWD, SC, ST, OBC, EWS, Vigilance Officers',
      keywordsHi: 'सामान्य जानकारी, लोक शिकायत अधिकारी, सतर्कता अधिकारी, संपर्क अधिकारी',
      bodyEn:
        'Official designated officers for Public and Staff Grievances, Liaison Officers for Persons with Disability, SC/ST, OBC, EWS, and Vigilance Officers across C-MET.',
      bodyHi:
        'लोक एवं कार्मिक शिकायत निवारण अधिकारी, दिव्यांगजन/एससी/एसटी/ओबीसी/ईडब्ल्यूएस संपर्क अधिकारी तथा सतर्कता अधिकारी विवरण।',
      url: '/about/general-information',
    },
    {
      titleEn: 'POSH Act, 2013 Compliance',
      titleHi: 'पॉश अधिनियम 2013 अनुपालन (POSH Act)',
      section: 'About',
      keywordsEn:
        'POSH Act 2013, Prevention of Sexual Harassment, Internal Complaints Committee, ICC, women at workplace, handbook',
      keywordsHi: 'पॉश अधिनियम 2013, कार्यस्थल पर महिलाओं का लैंगिक उत्पीड़न निवारण, आंतरिक शिकायत समिति',
      bodyEn:
        'Compliance with the Sexual Harassment of Women at Workplace Act 2013: statutory guidelines, Internal Complaints Committee (ICC) constitution, and handbook.',
      bodyHi:
        'कार्यस्थल पर महिलाओं के लैंगिक उत्पीड़न (रोकथाम, निषेध और निवारण) अधिनियम 2013 के तहत वैधानिक दिशा-निर्देश एवं आंतरिक शिकायत समिति गठन।',
      url: '/about/posh-act',
    },
    {
      titleEn: 'Public Grievances Redressal Mechanism',
      titleHi: 'लोक शिकायत निवारण तंत्र',
      section: 'About',
      keywordsEn:
        'Public Grievances, Public Grievance Officer, Dr S B Rane, CPGRAMS, redressal mechanism, complaints',
      keywordsHi: 'लोक शिकायतें, लोक शिकायत अधिकारी, सीपीग्राम्स पोर्टल',
      bodyEn:
        'C-MET Public Grievance Redressal mechanism: contact details of the Public Grievance Officer and integration with Government of India CPGRAMS portal.',
      bodyHi:
        'सी-मेट लोक शिकायत निवारण तंत्र: लोक शिकायत अधिकारी संपर्क विवरण और भारत सरकार सीपीग्राम्स पोर्टल लिंक।',
      url: '/about/public-grievances',
    },
    {
      titleEn: 'Website Certification & Security Audit',
      titleHi: 'वेबसाइट प्रमाणन एवं सुरक्षा ऑडिट',
      section: 'About',
      keywordsEn:
        'Website Certification, STQC, CDAC, Security Audit Certificate, GIGW compliance, website audit',
      keywordsHi: 'वेबसाइट प्रमाणन, एसटीक्यूसी, सी-डैक, सुरक्षा ऑडिट प्रमाणपत्र',
      bodyEn:
        'Official Security Audit Stage-II Certificate issued by C-DAC and STQC for the official website of Centre for Materials for Electronics Technology (C-MET).',
      bodyHi:
        'इलेक्ट्रॉनिकी सामग्री प्रौद्योगिकी केंद्र (सी-मेट) की आधिकारिक वेबसाइट के लिए सी-डैक / एसटीक्यूसी द्वारा जारी सुरक्षा ऑडिट प्रमाणपत्र।',
      url: '/about/website-certification',
    },
    {
      titleEn: 'RoHS Testing Services (NABL Accredited)',
      titleHi: 'आरओएचएस परीक्षण सेवाएं (एनएबीएल मान्यता प्राप्त)',
      section: 'Services',
      keywordsEn:
        'RoHS, IEC 62321, NABL, heavy metals, Lead Pb, Cadmium Cd, Mercury Hg, Hexavalent Chromium, PBB, PBDE, Phthalates, compliance',
      keywordsHi: 'आरओएचएस परीक्षण, एनएबीएल मान्यता, सीसा, कैडमियम, पारा, खतरनाक पदार्थ',
      bodyEn:
        'NABL-accredited laboratory for testing hazardous substances under European and Indian RoHS regulations as per IEC 62321 standards at Hyderabad.',
      bodyHi:
        'आईईसी 62321 मानकों के अनुसार हैदराबाद में यूरोपीय और भारतीय आरओएचएस विनियमों के तहत खतरनाक पदार्थों के परीक्षण हेतु एनएबीएल-मान्यता प्राप्त प्रयोगशाला।',
      url: '/services/rohs',
    },
    {
      titleEn: 'Centre of Excellence in E-Waste Management',
      titleHi: 'ई-अपशिष्ट प्रबंधन में उत्कृष्टता केंद्र (CoE in E-Waste)',
      section: 'Facilities',
      keywordsEn:
        'CoE E-Waste, circular economy, PCB recycling, lithium ion battery recycling, precious metals extraction, electronic scrap',
      keywordsHi:
        'ई-कचरा उत्कृष्टता केंद्र, चक्रीय अर्थव्यवस्था, पीसीबी पुनर्चक्रण, लिथियम बैटरी पुनर्चक्रण',
      bodyEn:
        'State-of-the-art Centre of Excellence in E-Waste Management at C-MET Hyderabad dedicated to circular economy and precious metals recovery from electronics waste.',
      bodyHi:
        'सी-मेट हैदराबाद में ई-कचरे से बहुमूल्य धातुओं की प्राप्ति और चक्रीय अर्थव्यवस्था को समर्पित अत्याधुनिक ई-अपशिष्ट प्रबंधन उत्कृष्टता केंद्र।',
      url: '/facilities/coe-ewaste',
    },
    {
      titleEn: 'Low Temperature Co-Fired Ceramic (LTCC) Technology Facility',
      titleHi: 'एलटीसीसी प्रौद्योगिकी सुविधा (LTCC Pilot Plant)',
      section: 'Facilities',
      keywordsEn:
        'LTCC, multilayer ceramics, tape casting, screen printing, high-frequency radar modules, Pune facility',
      keywordsHi: 'एलटीसीसी पायलट प्लांट, बहुस्तरीय सिरेमिक, टेप कास्टिंग, पुणे',
      bodyEn:
        'Dedicated LTCC pilot plant at C-MET Pune for microelectronics packaging, defense and aerospace communication modules.',
      bodyHi:
        'माइक्रोइलेक्ट्रॉनिक्स पैकेजिंग, रक्षा और एयरोस्पेस संचार मॉड्यूल हेतु सी-मेट पुणे में समर्पित एलटीसीसी पायलट प्लांट।',
      url: '/facilities/ltcc',
    },
    {
      titleEn: 'SAIF Characterization Facilities',
      titleHi: 'सैफ़ लक्षण वर्णन सुविधाएं (SAIF Facilities)',
      section: 'Services',
      keywordsEn:
        'SAIF, sophisticated analytical instruments, XRD, SEM, TEM, ICP-MS, FTIR, characterization',
      keywordsHi: 'सैफ़, विश्लेषणात्मक उपकरण, लक्षण वर्णन, एक्सआरडी, एसईएम',
      bodyEn:
        'Sophisticated Analytical Instrument Facilities (SAIF) offering advanced material characterization to industries, universities, and research institutions.',
      bodyHi:
        'उद्योगों, विश्वविद्यालयों और अनुसंधान संस्थानों को उन्नत सामग्री लक्षण वर्णन प्रदान करने वाली अत्याधुनिक विश्लेषणात्मक उपकरण सुविधाएं।',
      url: '/services/saif',
    },
    {
      titleEn: 'Technology Transfer & Products Catalog',
      titleHi: 'प्रौद्योगिकी हस्तांतरण एवं उत्पाद सूची',
      section: 'Products',
      keywordsEn:
        'Technology Transfer, EoI, Commercialization, Patents, Licensing, Aerogels, Sensors, Paste formulations',
      keywordsHi: 'प्रौद्योगिकी हस्तांतरण, उत्पाद, व्यावसायीकरण, पेटेंट, लाइसेंसिंग',
      bodyEn:
        'Commercializable technologies and products available for technology transfer and licensing to Indian industries and start-ups.',
      bodyHi:
        'भारतीय उद्योगों और स्टार्टअप्स को प्रौद्योगिकी हस्तांतरण और लाइसेंसिंग के लिए उपलब्ध वाणिज्यिक प्रौद्योगिकियां और उत्पाद।',
      url: '/technologies',
    },
    {
      titleEn: 'Right to Information (RTI)',
      titleHi: 'सूचना का अधिकार (RTI)',
      section: 'About',
      keywordsEn:
        'RTI, Public Information Officer, Appellate Authority, Section 4 1 b, proactive disclosure',
      keywordsHi: 'सूचना का अधिकार, आरटीआई, लोक सूचना अधिकारी',
      bodyEn:
        'Proactive disclosures under Section 4(1)(b) of the RTI Act, 2005, CPIO details, First Appellate Authority details and RTI filing guidelines.',
      bodyHi:
        'आरटीआई अधिनियम 2005 की धारा 4(1)(ख) के तहत सक्रिय प्रकटीकरण, सीपीआईओ और प्रथम अपीलीय प्राधिकारी विवरण।',
      url: '/rti',
    },
    {
      titleEn: 'Contact C-MET - Pune, Hyderabad & Thrissur',
      titleHi: 'संपर्क करें - पुणे, हैदराबाद एवं त्रिशूर प्रयोगशालाएं',
      section: 'Contact',
      keywordsEn:
        'Contact, Address, Email, Telephone, Pune HQ, Hyderabad, Thrissur, location map, directions',
      keywordsHi: 'संपर्क विवरण, पता, ईमेल, दूरभाष, पुणे, हैदराबाद, त्रिशूर',
      bodyEn:
        'Official contact information, email addresses, phone numbers, and addresses for C-MET Headquarters at Pune and regional laboratories at Hyderabad and Thrissur.',
      bodyHi:
        'सी-मेट मुख्यालय पुणे और हैदराबाद एवं त्रिशूर की क्षेत्रीय प्रयोगशालाओं के आधिकारिक संपर्क सूत्र, पते और फोन नंबर।',
      url: '/contact',
    },
  ];

  staticPages.forEach((page, idx) => {
    // English
    items.push({
      id: `page-${idx}-en`,
      title: page.titleEn,
      section: page.section,
      keywords: page.keywordsEn,
      body: page.bodyEn,
      url: page.url,
      locale: 'en',
    });

    // Hindi
    items.push({
      id: `page-${idx}-hi`,
      title: page.titleHi,
      section: page.section,
      keywords: page.keywordsHi,
      body: page.bodyHi,
      url: page.url,
      locale: 'hi',
    });
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    totalItems: items.length,
    fuseOptions: {
      keys: [
        { name: 'title', weight: 0.5 },
        { name: 'keywords', weight: 0.3 },
        { name: 'body', weight: 0.2 },
      ],
      threshold: 0.4,
      ignoreLocation: true,
      includeMatches: true,
      includeScore: true,
      minMatchCharLength: 2,
    },
    items,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(`✓ Generated Fuse.js search index with ${items.length} records at ${OUT_PATH}`);
}

buildIndex();
