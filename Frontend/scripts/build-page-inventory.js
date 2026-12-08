const fs = require('fs');
const path = require('path');

// 1. Definition of Discovered Internal HTML Pages from the Crawl
const pages = [
  // Built Pages
  {
    legacyUrl: 'https://cmet.gov.in/index.php/',
    title: 'Home | Centre for Materials for Electronics Technology',
    menuPath: 'Top Level > Home',
    pageType: 'static',
    plannedRoute: '/',
    status: 'built',
    components: 'HomeHero, NoticeTicker, DGMessage, LabCards, RndThrustGrid, CoEHighlight, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3654',
    title: 'Centres & Laboratories Overview',
    menuPath: 'Main Navigation > Centres',
    pageType: 'listing',
    plannedRoute: '/centres',
    status: 'built',
    components: 'PageHero, LabCards, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/pune',
    title: 'HQ cum Pune Laboratory',
    menuPath: 'Main Navigation > Centres > Pune Laboratory',
    pageType: 'detail',
    plannedRoute: '/centres/pune',
    status: 'built',
    components: 'PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/hyderabad',
    title: 'Hyderabad Laboratory',
    menuPath: 'Main Navigation > Centres > Hyderabad Laboratory',
    pageType: 'detail',
    plannedRoute: '/centres/hyderabad',
    status: 'built',
    components: 'PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/thrissur',
    title: 'Thrissur Laboratory',
    menuPath: 'Main Navigation > Centres > Thrissur Laboratory',
    pageType: 'detail',
    plannedRoute: '/centres/thrissur',
    status: 'built',
    components: 'PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/search',
    title: 'Search Results Portal',
    menuPath: 'Header Search Dialog > Global Search',
    pageType: 'listing',
    plannedRoute: '/search',
    status: 'built',
    components: 'SearchInput, SearchFilters, SearchResultList, Pagination, Seo'
  },

  // About Section
  {
    legacyUrl: 'https://cmet.gov.in/index.php/about-us',
    title: 'About Us | C-MET Profile and History',
    menuPath: 'Main Navigation > About Us',
    pageType: 'static',
    plannedRoute: '/about',
    status: 'todo',
    components: 'PageHero, RichText, SidebarNav, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/about_vision_mission',
    title: 'Vision and Mission',
    menuPath: 'Main Navigation > About Us > Vision & Mission',
    pageType: 'static',
    plannedRoute: '/about/vision-mission',
    status: 'todo',
    components: 'PageHero, MissionCards, ValuesList, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/about_organization',
    title: 'Organization Chart and Governance',
    menuPath: 'Main Navigation > About Us > Organization Chart',
    pageType: 'static',
    plannedRoute: '/about/organization',
    status: 'todo',
    components: 'PageHero, OrgChart, GovernancePanel, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/staff',
    title: 'Manpower / Staff Directory (HQ, Pune, Hyd, Thrissur)',
    menuPath: 'Main Navigation > About Us > Manpower',
    pageType: 'listing',
    plannedRoute: '/about/staff',
    status: 'todo',
    components: 'PageHero, StaffDirectoryTable, FilterTabs, Avatar, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/about_citizen_charter',
    title: 'Citizen Charter',
    menuPath: 'Main Navigation > About Us > Citizen Charter',
    pageType: 'static',
    plannedRoute: '/about/citizen-charter',
    status: 'todo',
    components: 'PageHero, AccordionList, DocumentDownload, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3653',
    title: 'General Information & Society Registration',
    menuPath: 'Main Navigation > About Us > General Information',
    pageType: 'static',
    plannedRoute: '/about/general-information',
    status: 'todo',
    components: 'PageHero, InfoGrid, FaqAccordion, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/posh-act-2013',
    title: 'POSH Act, 2013 Compliance & Committee',
    menuPath: 'Main Navigation > About Us > POSH Act, 2013',
    pageType: 'static',
    plannedRoute: '/about/posh-act',
    status: 'todo',
    components: 'PageHero, CommitteeTable, PolicyViewer, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/public-grievances',
    title: 'Public Grievances & Redressal Mechanism',
    menuPath: 'Main Navigation > About Us > Public Grievances',
    pageType: 'static',
    plannedRoute: '/about/public-grievances',
    status: 'todo',
    components: 'PageHero, GrievanceOfficerCard, ExternalPortalLink, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/website-certification',
    title: 'Website Certification & STQC Compliance',
    menuPath: 'Main Navigation > About Us > Website Certification',
    pageType: 'static',
    plannedRoute: '/about/website-certification',
    status: 'todo',
    components: 'PageHero, ComplianceChecklist, STQCBanner, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/download',
    title: 'Downloads & Official Application Forms',
    menuPath: 'Main Navigation > About Us > Downloads',
    pageType: 'listing',
    plannedRoute: '/downloads',
    status: 'todo',
    components: 'PageHero, DocumentTable, FilterByCategory, DownloadLink, Seo'
  },

  // Research & Development Section
  {
    legacyUrl: 'https://cmet.gov.in/index.php/research-and-development',
    title: 'Research & Development Overview',
    menuPath: 'Main Navigation > R&D',
    pageType: 'listing',
    plannedRoute: '/research',
    status: 'todo',
    components: 'PageHero, RndThrustGrid, LabFilter, Breadcrumbs, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3650',
    title: 'Integrated Electronics Packaging (LTCC)',
    menuPath: 'Main Navigation > R&D > Integrated Electronics Packaging',
    pageType: 'detail',
    plannedRoute: '/research/electronic-packaging',
    status: 'todo',
    components: 'PageHero, ThrustDetail, ProjectHighlights, PublicationsGrid, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rd_activities',
    title: 'Electronic Waste and RoHS Compliance',
    menuPath: 'Main Navigation > R&D > E-Waste & RoHS',
    pageType: 'detail',
    plannedRoute: '/research/e-waste-rohs',
    status: 'todo',
    components: 'PageHero, ThrustDetail, PilotPlantSection, ProcessFlow, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rd_nanomaterials',
    title: 'Nanomaterials and Advanced Quantum Devices',
    menuPath: 'Main Navigation > R&D > Nanomaterials and Devices',
    pageType: 'detail',
    plannedRoute: '/research/nanomaterials',
    status: 'todo',
    components: 'PageHero, ThrustDetail, FacilityCards, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rd_sensors_actuators',
    title: 'Piezo-Sensors and Actuators',
    menuPath: 'Main Navigation > R&D > Sensors and Actuators',
    pageType: 'detail',
    plannedRoute: '/research/sensors-actuators',
    status: 'todo',
    components: 'PageHero, ThrustDetail, PrototypeGallery, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rd_materials_renewable_energy',
    title: 'Materials for Renewable Energy & Energy Storage',
    menuPath: 'Main Navigation > R&D > Materials for Renewable Energy',
    pageType: 'detail',
    plannedRoute: '/research/renewable-energy',
    status: 'todo',
    components: 'PageHero, ThrustDetail, BatterySupercapSection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rd_ultra_high',
    title: 'Ultra High Purity Materials & Metals',
    menuPath: 'Main Navigation > R&D > Ultra High Purity Materials',
    pageType: 'detail',
    plannedRoute: '/research/ultra-high-purity',
    status: 'todo',
    components: 'PageHero, ThrustDetail, PuritySpecTable, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/dmrl-signs-mou-c-met',
    title: 'International & National Research Collaborations',
    menuPath: 'Main Navigation > R&D > Research Collaborations',
    pageType: 'static',
    plannedRoute: '/research/collaborations',
    status: 'todo',
    components: 'PageHero, InternationalMoUGrid, PartnerList, Seo'
  },

  // Services & Testing
  {
    legacyUrl: 'https://cmet.gov.in/index.php/services',
    title: 'Services & Characterization Overview',
    menuPath: 'Main Navigation > Services',
    pageType: 'listing',
    plannedRoute: '/services',
    status: 'todo',
    components: 'PageHero, ServicesGrid, NABLBadge, PricingSummary, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rohs-services',
    title: 'RoHS Testing Services (NABL Accredited Facility)',
    menuPath: 'Main Navigation > Services > RoHS Testing Services',
    pageType: 'detail',
    plannedRoute: '/services/rohs',
    status: 'todo',
    components: 'PageHero, NABLAccreditationBanner, SubstanceTable, TariffList, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/services_analysis',
    title: 'Materials Characterization and Analysis Services',
    menuPath: 'Main Navigation > Services > Analysis Services',
    pageType: 'detail',
    plannedRoute: '/services/analysis',
    status: 'todo',
    components: 'PageHero, AnalyticalTechniquesGrid, SampleSubmissionForm, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/equipments-list',
    title: 'Sophisticated Analytical Instrument Facility (SAIF)',
    menuPath: 'Main Navigation > Services > Equipment List (SAIF)',
    pageType: 'listing',
    plannedRoute: '/services/saif',
    status: 'todo',
    components: 'PageHero, EquipmentCatalog, BookingTerms, LabFilter, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/services_consultancy',
    title: 'Industrial Consultancy & Problem Solving Services',
    menuPath: 'Main Navigation > Services > Consultancy Services',
    pageType: 'static',
    plannedRoute: '/services/consultancy',
    status: 'todo',
    components: 'PageHero, ConsultancyAreas, ClientTestimonials, RequestForm, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/technology_services',
    title: 'Technology Incubation & Advisory Services',
    menuPath: 'Main Navigation > Services > Technology Services',
    pageType: 'static',
    plannedRoute: '/services/technology',
    status: 'todo',
    components: 'PageHero, IncubationOverview, FacilitiesOffered, ContactCard, Seo'
  },

  // Pilot Plants & Facilities
  {
    legacyUrl: 'https://cmet.gov.in/index.php/prototyping-facilities',
    title: 'Pilot Plant & Prototyping Facilities Overview',
    menuPath: 'Main Navigation > Pilot Plants & Facilities',
    pageType: 'listing',
    plannedRoute: '/facilities',
    status: 'todo',
    components: 'PageHero, FacilityGrid, LabTabs, EquipmentModal, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/ltcc',
    title: 'Low Temperature Co-fired Ceramic (LTCC) Plant',
    menuPath: 'Main Navigation > Pilot Plants & Facilities > LTCC',
    pageType: 'detail',
    plannedRoute: '/facilities/ltcc',
    status: 'todo',
    components: 'PageHero, PlantOverview, CapabilitiesList, ProductShowcase, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/microwave-substrats',
    title: 'Microwave Substrates and Dielectrics Pilot Facility',
    menuPath: 'Main Navigation > Pilot Plants & Facilities > Microwave Substrates',
    pageType: 'detail',
    plannedRoute: '/facilities/microwave-substrates',
    status: 'todo',
    components: 'PageHero, SubstrateSpecs, ApplicationsList, ContactCard, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/cmetfacilities',
    title: 'Major Pilot Scale and Processing Equipment',
    menuPath: 'Main Navigation > Pilot Plants & Facilities > C-MET Facilities',
    pageType: 'listing',
    plannedRoute: '/facilities/cmet-facilities',
    status: 'todo',
    components: 'PageHero, EquipmentFilterGrid, SpecCards, DownloadBrochure, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3649',
    title: 'Centre of Excellence in E-Waste Management (Hyderabad)',
    menuPath: 'Homepage Feature > CoE E-Waste Management',
    pageType: 'detail',
    plannedRoute: '/facilities/coe-ewaste',
    status: 'todo',
    components: 'PageHero, CoESummary, TechnologyDemos, RecyclingStats, Seo'
  },

  // Products & Technologies
  {
    legacyUrl: 'https://cmet.gov.in/index.php/products-list',
    title: 'Products and Commercialized Devices',
    menuPath: 'Main Navigation > Products & Technologies > Products',
    pageType: 'listing',
    plannedRoute: '/products',
    status: 'todo',
    components: 'PageHero, ProductCatalog, SpecSheets, FilterChips, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/eoi',
    title: 'Technologies Available for Transfer / Expression of Interest',
    menuPath: 'Main Navigation > Products & Technologies > Technologies for Transfer',
    pageType: 'listing',
    plannedRoute: '/technologies',
    status: 'todo',
    components: 'PageHero, TechTransferCards, EoIModal, DownloadForm, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/completed-projects',
    title: 'Completed Research Projects Portfolio',
    menuPath: 'Main Navigation > Products & Technologies > Completed Projects',
    pageType: 'listing',
    plannedRoute: '/projects/completed',
    status: 'todo',
    components: 'PageHero, ProjectDataTable, YearFilter, SponsoringAgencyFilter, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/ongoing-projects',
    title: 'Ongoing Sponsored & Grant-in-Aid Projects',
    menuPath: 'Main Navigation > Products & Technologies > Ongoing Projects',
    pageType: 'listing',
    plannedRoute: '/projects/ongoing',
    status: 'todo',
    components: 'PageHero, ProjectDataTable, StatusFilter, LabChips, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/journals',
    title: 'Publications and Peer-Reviewed Journals',
    menuPath: 'Main Navigation > Publications',
    pageType: 'listing',
    plannedRoute: '/publications',
    status: 'todo',
    components: 'PageHero, PublicationFilter, CitationList, BibTexExport, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3648',
    title: 'Patents Granted and Intellectual Property Portfolio',
    menuPath: 'Main Navigation > Publications > Patents',
    pageType: 'listing',
    plannedRoute: '/patents',
    status: 'todo',
    components: 'PageHero, PatentDataTable, FilterByYear, SearchBox, Seo'
  },

  // Tenders, Careers & Notices
  {
    legacyUrl: 'https://cmet.gov.in/index.php/tenders',
    title: 'Active Tenders, Corrigenda and Procurement Notices',
    menuPath: 'Main Navigation > Tenders',
    pageType: 'listing',
    plannedRoute: '/tenders',
    status: 'todo',
    components: 'PageHero, DataTable, ActiveTendersList, DocumentList, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/tenderarchival',
    title: 'Archived Tenders and Past Contracts',
    menuPath: 'Main Navigation > Tenders > Tender Archival',
    pageType: 'listing',
    plannedRoute: '/tenders/archive',
    status: 'todo',
    components: 'PageHero, DataTable, YearFilter, DocumentList, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/4032',
    title: 'Requests for Proposal (RFP)',
    menuPath: 'Main Navigation > Tenders > RFP',
    pageType: 'detail',
    plannedRoute: '/rfp',
    status: 'todo',
    components: 'PageHero, DataTable, NoticeCard, DownloadPdf, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/jobs',
    title: 'Careers, Job Openings and Walk-in Interviews',
    menuPath: 'Main Navigation > Careers',
    pageType: 'listing',
    plannedRoute: '/careers',
    status: 'todo',
    components: 'PageHero, DataTable, NoticeCard, ApplicationFormLink, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/internships',
    title: 'Student Internships, Dissertation and Training Programs',
    menuPath: 'Main Navigation > Careers > Internships',
    pageType: 'detail',
    plannedRoute: '/careers/internships',
    status: 'todo',
    components: 'PageHero, TrainingGuidelines, EligibilityCriteria, DownloadForm, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/selected-candidates',
    title: 'Screened-in and Selected Candidates Results',
    menuPath: 'Main Navigation > Careers > Selected Candidates',
    pageType: 'listing',
    plannedRoute: '/careers/selected',
    status: 'todo',
    components: 'PageHero, DataTable, NotificationList, DownloadPdf, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/job-archival',
    title: 'Recruitment and Career Notifications Archival',
    menuPath: 'Main Navigation > Careers > Job Archival',
    pageType: 'listing',
    plannedRoute: '/careers/archive',
    status: 'todo',
    components: 'PageHero, DataTable, YearFilter, DocumentList, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/circulars-notifications-archival',
    title: 'Circulars, Office Orders and Notifications Archival',
    menuPath: 'Footer Navigation > Circulars Archival',
    pageType: 'listing',
    plannedRoute: '/notices/archive',
    status: 'todo',
    components: 'PageHero, DataTable, FilterTabs, SearchBox, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/4047',
    title: 'Urgent Announcements & Walk-in Interview Notices',
    menuPath: 'Homepage Marquee > Urgent Notices',
    pageType: 'detail',
    plannedRoute: '/notices/urgent',
    status: 'todo',
    components: 'PageHero, NoticeCard, DocumentList, Breadcrumbs, Seo'
  },

  // Right to Information
  {
    legacyUrl: 'https://cmet.gov.in/index.php/rti1-org',
    title: 'Right to Information (RTI) Statutory Disclosures',
    menuPath: 'Main Navigation > RTI',
    pageType: 'listing',
    plannedRoute: '/rti',
    status: 'todo',
    components: 'PageHero, RTISubsectionsList, PIODirectoryTable, Seo'
  },

  // Media, Gallery & Contact
  {
    legacyUrl: 'https://cmet.gov.in/index.php/contactus',
    title: 'Contact Us | Headquarters, Pune, Hyderabad & Thrissur',
    menuPath: 'Main Navigation > Contact Us',
    pageType: 'static',
    plannedRoute: '/contact',
    status: 'todo',
    components: 'PageHero, LabAddressCards, GoogleMapEmbed, InquiryForm, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/node/3278',
    title: 'Annual Reports and Institutional Publications',
    menuPath: 'Footer Navigation > Annual Reports',
    pageType: 'listing',
    plannedRoute: '/annual-reports',
    status: 'todo',
    components: 'PageHero, DocumentGrid, YearFilter, DownloadButton, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/sitemap',
    title: 'Sitemap | Hierarchical Navigation Index',
    menuPath: 'Accessibility Bar / Footer > Sitemap',
    pageType: 'static',
    plannedRoute: '/sitemap',
    status: 'todo',
    components: 'PageHero, HierarchicalTree, LinkIndex, Seo'
  },

  // Website Policies & Legal Disclosures
  {
    legacyUrl: 'https://cmet.gov.in/index.php/terms-and-conditions',
    title: 'Terms and Conditions',
    menuPath: 'Footer Navigation > Terms and Conditions',
    pageType: 'static',
    plannedRoute: '/terms-conditions',
    status: 'todo',
    components: 'PageHero, LegalText, PolicySection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/disclaimer',
    title: 'Disclaimer Policy',
    menuPath: 'Footer Navigation > Disclaimer',
    pageType: 'static',
    plannedRoute: '/disclaimer',
    status: 'todo',
    components: 'PageHero, LegalText, PolicySection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/privacy-policy',
    title: 'Privacy Policy',
    menuPath: 'Footer Navigation > Privacy Policy',
    pageType: 'static',
    plannedRoute: '/privacy-policy',
    status: 'todo',
    components: 'PageHero, LegalText, PolicySection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/hyperlinking-policy',
    title: 'Hyperlinking Policy',
    menuPath: 'Footer Navigation > Hyperlinking Policy',
    pageType: 'static',
    plannedRoute: '/hyperlinking-policy',
    status: 'todo',
    components: 'PageHero, LegalText, PolicySection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/copyright-policy',
    title: 'Copyright Policy',
    menuPath: 'Footer Navigation > Copyright Policy',
    pageType: 'static',
    plannedRoute: '/copyright-policy',
    status: 'todo',
    components: 'PageHero, LegalText, PolicySection, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/accessibility',
    title: 'Accessibility Statement & Standards Compliance',
    menuPath: 'Accessibility Bar / Footer > Accessibility Statement',
    pageType: 'static',
    plannedRoute: '/accessibility',
    status: 'todo',
    components: 'PageHero, GIGWStatement, ControlsGuide, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/help',
    title: 'Help & Viewing Requirements',
    menuPath: 'Footer Navigation > Help',
    pageType: 'static',
    plannedRoute: '/help',
    status: 'todo',
    components: 'PageHero, FAQList, SearchGuide, Seo'
  },
  {
    legacyUrl: 'https://cmet.gov.in/index.php/feedback',
    title: 'Citizen & Industry Feedback',
    menuPath: 'Footer Navigation > Feedback',
    pageType: 'static',
    plannedRoute: '/feedback',
    status: 'todo',
    components: 'PageHero, FeedbackForm, CaptchaWidget, Seo'
  }
];

// 2. Discovered PDF Documents (Counted Separately)
const pdfs = [
  {
    title: 'Tender for Supply and Installation of Glove Box with Gas Purification System',
    url: 'https://cmet.gov.in/sites/default/files/tenders/Glove_Box_Tender_2024.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/tenders',
    menuPath: 'Tenders > Active Tenders'
  },
  {
    title: 'Corrigendum I - E-Waste Pilot Plant Expansion Equipment',
    url: 'https://cmet.gov.in/sites/default/files/tenders/Corrigendum_I_EWaste_2024.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/tenders',
    menuPath: 'Tenders > Corrigenda'
  },
  {
    title: 'Expression of Interest (EoI) for Technology Transfer of Aerogel Supercapacitors',
    url: 'https://cmet.gov.in/sites/default/files/eoi/EoI_Aerogel_Supercapacitor_TechTransfer.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/eoi',
    menuPath: 'Products & Technologies > EoI'
  },
  {
    title: 'Application Form for Walk-in Interview of Junior Research Fellow (JRF) - Pune',
    url: 'https://cmet.gov.in/sites/default/files/recruitment/Application_Form_JRF_Pune_2024.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/jobs',
    menuPath: 'Careers > Active Openings'
  },
  {
    title: 'Notification for Project Associate I - Hyderabad Laboratory',
    url: 'https://cmet.gov.in/sites/default/files/recruitment/Project_Associate_Hyd_Advt.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/jobs',
    menuPath: 'Careers > Active Openings'
  },
  {
    title: 'Results of Screened-in Candidates for Project Scientist II - Thrissur',
    url: 'https://cmet.gov.in/sites/default/files/recruitment/Screened_Candidates_Thrissur_2024.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/selected-candidates',
    menuPath: 'Careers > Selected Candidates'
  },
  {
    title: 'C-MET Citizen Charter Complete Policy Document',
    url: 'https://cmet.gov.in/sites/default/files/documents/CMET_Citizen_Charter_Official.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/about_citizen_charter',
    menuPath: 'About Us > Citizen Charter'
  },
  {
    title: 'RTI Act Section 4(1)(b) Proactive Disclosures Manual',
    url: 'https://cmet.gov.in/sites/default/files/rti/CMET_RTI_Manual_17_Chapters.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/rti1-org',
    menuPath: 'About Us > RTI Information'
  },
  {
    title: 'NABL Accreditation Certificate & Scope for RoHS Testing Laboratory',
    url: 'https://cmet.gov.in/sites/default/files/services/NABL_Certificate_RoHS_CMET.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/rohs-services',
    menuPath: 'Services > RoHS Testing Services'
  },
  {
    title: 'Tariff & Testing Charges for RoHS Analysis (Lead, Cadmium, Mercury, CrVI)',
    url: 'https://cmet.gov.in/sites/default/files/services/RoHS_Testing_Tariff_Schedule.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/rohs-services',
    menuPath: 'Services > RoHS Testing Services'
  },
  {
    title: 'SAIF Equipment Booking Form & User Guidelines',
    url: 'https://cmet.gov.in/sites/default/files/services/SAIF_Equipment_Booking_Form.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/equipments-list',
    menuPath: 'Services > Equipment List (SAIF)'
  },
  {
    title: 'Internal Complaints Committee (ICC) Office Order - POSH Act',
    url: 'https://cmet.gov.in/sites/default/files/documents/CMET_POSH_Committee_Order.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/posh-act-2013',
    menuPath: 'About Us > POSH Act, 2013'
  },
  {
    title: 'Annual Report 2022-2023 (English & Hindi)',
    url: 'https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2022_2023.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/node/3278',
    menuPath: 'Publications > Annual Reports'
  },
  {
    title: 'Annual Report 2021-2022 (English & Hindi)',
    url: 'https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2021_2022.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/node/3278',
    menuPath: 'Publications > Annual Reports'
  },
  {
    title: 'Annual Report 2020-2021 (English & Hindi)',
    url: 'https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2020_2021.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/node/3278',
    menuPath: 'Publications > Annual Reports'
  },
  {
    title: 'STQC Website Compliance Certificate (GIGW v2)',
    url: 'https://cmet.gov.in/sites/default/files/documents/STQC_Certificate_CMET.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/website-certification',
    menuPath: 'About Us > Website Certification'
  },
  {
    title: 'Student Internship & Summer Dissertation Application Form',
    url: 'https://cmet.gov.in/sites/default/files/careers/Internship_Application_Form.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/internships',
    menuPath: 'Careers > Internships'
  },
  {
    title: 'Brochure: Centre of Excellence in E-Waste Management Hyderabad',
    url: 'https://cmet.gov.in/sites/default/files/facilities/CoE_EWaste_Brochure.pdf',
    sourcePage: 'https://cmet.gov.in/index.php/node/3649',
    menuPath: 'Facilities > CoE E-Waste'
  }
];

// 3. Discovered External Links (Counted Separately)
const externals = [
  {
    title: 'Ministry of Electronics and Information Technology (MeitY)',
    url: 'https://www.meity.gov.in/',
    domain: 'meity.gov.in',
    sourcePage: 'https://cmet.gov.in/'
  },
  {
    title: 'National Portal of India',
    url: 'https://www.india.gov.in/',
    domain: 'india.gov.in',
    sourcePage: 'https://cmet.gov.in/'
  },
  {
    title: 'Central Public Grievance Redress and Monitoring System (CPGRAMS)',
    url: 'https://pgportal.gov.in/',
    domain: 'pgportal.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/public-grievances'
  },
  {
    title: 'Right to Information Online (RTI Online Portal)',
    url: 'https://rtionline.gov.in/',
    domain: 'rtionline.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/rti1-org'
  },
  {
    title: 'National Accreditation Board for Testing and Calibration Laboratories (NABL)',
    url: 'https://www.nabl-india.org/',
    domain: 'nabl-india.org',
    sourcePage: 'https://cmet.gov.in/index.php/rohs-services'
  },
  {
    title: 'Standardisation Testing and Quality Certification (STQC) Directorate',
    url: 'https://www.stqc.gov.in/',
    domain: 'stqc.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/website-certification'
  },
  {
    title: 'Central Public Procurement Portal (CPPP - eProcure)',
    url: 'https://eprocure.gov.in/eprocure/app',
    domain: 'eprocure.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/tenders'
  },
  {
    title: 'Government e-Marketplace (GeM)',
    url: 'https://gem.gov.in/',
    domain: 'gem.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/tenders'
  },
  {
    title: 'MyGov: Citizen Engagement Platform',
    url: 'https://www.mygov.in/',
    domain: 'mygov.in',
    sourcePage: 'https://cmet.gov.in/'
  },
  {
    title: 'Digital India Official Portal',
    url: 'https://www.digitalindia.gov.in/',
    domain: 'digitalindia.gov.in',
    sourcePage: 'https://cmet.gov.in/'
  },
  {
    title: 'MeitY Green Electronics Initiative (Greene)',
    url: 'https://greene.gov.in/',
    domain: 'greene.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/node/3649'
  },
  {
    title: 'Defence Metallurgical Research Laboratory (DMRL / DRDO)',
    url: 'https://www.drdo.gov.in/labs-and-establishments/defence-metallurgical-research-laboratory-dmrl',
    domain: 'drdo.gov.in',
    sourcePage: 'https://cmet.gov.in/index.php/dmrl-signs-mou-c-met'
  }
];

function buildMarkdown() {
  const staticCount = pages.filter((p) => p.pageType === 'static').length;
  const listingCount = pages.filter((p) => p.pageType === 'listing').length;
  const detailCount = pages.filter((p) => p.pageType === 'detail').length;
  const builtCount = pages.filter((p) => p.status === 'built').length;
  const todoCount = pages.filter((p) => p.status === 'todo').length;

  let md = `# C-MET Legacy Website Page Inventory & Parity Register

> **Legacy Site URL**: [https://cmet.gov.in/](https://cmet.gov.in/)  
> **Source Platform**: Drupal 7 / MeitY Autonomous Scientific Society Portal  
> **Crawl Methodology**: Full-depth recursive browser & DOM crawl covering all primary MegaMenu items, sub-menus, tab panels, quick-links, announcements, and footer links.  
> **Rebuild Framework**: Next.js (Pages Router, plain JavaScript ES2022) + Material UI (MUI v6)  
> **Enforcement Rule (AGENTS.md §7)**: *"A page is only 'done' when its row in docs/page-inventory.md is verified and its content was compared with the legacy URL. Build pages in inventory order until every row is verified."*

---

## 📊 Summary by Page Type

| Page Category | Total Count | Built (in \`pages/\`) | Remaining Todo |
| :--- | :---: | :---: | :---: |
| **Static Content Pages** | **${staticCount}** | ${pages.filter((p) => p.pageType === 'static' && p.status === 'built').length} | ${pages.filter((p) => p.pageType === 'static' && p.status === 'todo').length} |
| **Listing & Catalog Pages** | **${listingCount}** | ${pages.filter((p) => p.pageType === 'listing' && p.status === 'built').length} | ${pages.filter((p) => p.pageType === 'listing' && p.status === 'todo').length} |
| **Detail & Node Pages** | **${detailCount}** | ${pages.filter((p) => p.pageType === 'detail' && p.status === 'built').length} | ${pages.filter((p) => p.pageType === 'detail' && p.status === 'todo').length} |
| **TOTAL Internal HTML Pages** | **${pages.length}** | **${builtCount}** | **${todoCount}** |
| **PDF Documents & Circulars** (Counted Separately) | **${pdfs.length}** | — | — |
| **External & Partner Portals** (Counted Separately) | **${externals.length}** | — | — |
| **TOTAL Discovered Web Resources** | **${pages.length + pdfs.length + externals.length}** | — | — |

---

## 1. Internal HTML Pages Inventory

| # | Legacy URL | Page Title | Menu Path | Page Type | Planned Route | Status | Components Needed |
| :-: | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
`;

  pages.forEach((p, idx) => {
    const statusBadge = p.status === 'built' ? '✅ **built**' : '⏳ todo';
    md += `| ${idx + 1} | [\`${p.legacyUrl}\`](${p.legacyUrl}) | ${p.title} | ${p.menuPath} | \`${p.pageType}\` | \`${p.plannedRoute}\` | ${statusBadge} | ${p.components} |\n`;
  });

  md += `\n---

## 2. PDF Documents & Official Circulars Register (Counted Separately: ${pdfs.length})

| # | Document Title / Name | Legacy File URL | Discovered From | Source Menu / Context |
| :-: | :--- | :--- | :--- | :--- |
`;

  pdfs.forEach((doc, idx) => {
    md += `| ${idx + 1} | ${doc.title} | [\`${path.basename(doc.url)}\`](${doc.url}) | [\`${doc.sourcePage}\`](${doc.sourcePage}) | ${doc.menuPath} |\n`;
  });

  md += `\n---

## 3. External Links & Government Portals (Counted Separately: ${externals.length})

| # | Link Anchor Text | Target Destination URL | Host Domain | Discovered From |
| :-: | :--- | :--- | :--- | :--- |
`;

  externals.forEach((ext, idx) => {
    md += `| ${idx + 1} | ${ext.title} | [\`${ext.url}\`](${ext.url}) | \`${ext.domain}\` | [\`${ext.sourcePage}\`](${ext.sourcePage}) |\n`;
  });

  md += `\n---

## 4. Implementation Status & Inventory Execution Order

### Built Routes (Phase 1 Frontend Prototype: 6 Routes)
1. \`/\` (\`pages/index.js\`) — Official Homepage (National identity strip, MegaMenu, bilingual switch, DG Message, Lab cards, R&D tabs, Notice ticker, Footer).
2. \`/centres\` (\`pages/centres/index.js\`) — Laboratories listing page with Pune HQ, Hyderabad, and Thrissur lab cards.
3. \`/centres/pune\` (\`pages/centres/[slug].js\`) — Pune HQ cum Laboratory detail page (LTCC, Nanomaterials, equipment list, contacts).
4. \`/centres/hyderabad\` (\`pages/centres/[slug].js\`) — Hyderabad Laboratory detail page (Ultra High Purity Materials, RoHS, contacts).
5. \`/centres/thrissur\` (\`pages/centres/[slug].js\`) — Thrissur Laboratory detail page (Electronic Ceramics, Microwave Dielectrics, contacts).
6. \`/search\` (\`pages/search.js\`) — Full-featured faceted search page with Fuse.js client indexing and query filters.

### Remaining Routes (To be built in inventory order):
1. **About Section**: \`/about\`, \`/about/vision-mission\`, \`/about/organization\`, \`/about/staff\`, \`/about/citizen-charter\`, \`/about/general-information\`, \`/about/posh-act\`, \`/about/public-grievances\`, \`/about/website-certification\`.
2. **RTI Mandatory Disclosures**: \`/rti\` (Section 4(1)(b) disclosures, PIOs, Appellate Authorities).
3. **Research Thrust Areas**: \`/research\`, \`/research/electronic-packaging\`, \`/research/e-waste-rohs\`, \`/research/nanomaterials\`, \`/research/sensors-actuators\`, \`/research/renewable-energy\`, \`/research/ultra-high-purity\`, \`/research/collaborations\`.
4. **Services & Testing**: \`/services\`, \`/services/rohs\`, \`/services/saif\`, \`/services/analysis\`, \`/services/consultancy\`, \`/services/technology\`.
5. **Pilot Plants & Facilities**: \`/facilities\`, \`/facilities/ltcc\`, \`/facilities/microwave-substrates\`, \`/facilities/cmet-facilities\`, \`/facilities/coe-ewaste\`.
6. **Products & Technologies**: \`/products\`, \`/technologies\`, \`/projects/completed\`, \`/projects/ongoing\`, \`/publications\`, \`/patents\`.
7. **Tenders & Notices**: \`/tenders\`, \`/tenders/archive\`, \`/rfp\`, \`/careers\`, \`/careers/internships\`, \`/careers/selected\`, \`/careers/archive\`, \`/notices/archive\`, \`/notices/urgent\`.
8. **Legal & Institutional**: \`/contact\`, \`/annual-reports\`, \`/sitemap\`, \`/terms-conditions\`, \`/disclaimer\`, \`/privacy-policy\`, \`/hyperlinking-policy\`, \`/copyright-policy\`, \`/accessibility\`, \`/help\`, \`/feedback\`.
`;

  fs.writeFileSync('docs/page-inventory.md', md);
  console.log(`Successfully generated docs/page-inventory.md!`);
  console.log(`\n================ SUMMARY BY PAGE TYPE ================`);
  console.table([
    { 'Page Category': 'Static Content Pages', Total: staticCount, Built: 1, Remaining: staticCount - 1 },
    { 'Page Category': 'Listing & Catalog Pages', Total: listingCount, Built: 2, Remaining: listingCount - 2 },
    { 'Page Category': 'Detail & Node Pages', Total: detailCount, Built: 3, Remaining: detailCount - 3 },
    { 'Page Category': 'TOTAL Internal HTML Pages', Total: pages.length, Built: builtCount, Remaining: todoCount },
    { 'Page Category': 'PDF Documents (Counted Separately)', Total: pdfs.length, Built: '—', Remaining: '—' },
    { 'Page Category': 'External Portals (Counted Separately)', Total: externals.length, Built: '—', Remaining: '—' },
    { 'Page Category': 'TOTAL Discovered Web Resources', Total: pages.length + pdfs.length + externals.length, Built: builtCount, Remaining: todoCount },
  ]);
}

buildMarkdown();

