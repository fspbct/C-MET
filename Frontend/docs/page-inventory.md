# C-MET Legacy Website Page Inventory & Parity Register

> **Legacy Site URL**: [https://cmet.gov.in/](https://cmet.gov.in/)  
> **Source Platform**: Drupal 7 / MeitY Autonomous Scientific Society Portal  
> **Crawl Methodology**: Full-depth recursive browser & DOM crawl covering all primary MegaMenu items, sub-menus, tab panels, quick-links, announcements, and footer links.  
> **Rebuild Framework**: Next.js (Pages Router, plain JavaScript ES2022) + Material UI (MUI v6)  
> **Enforcement Rule (AGENTS.md §7)**: *"A page is only 'done' when its row in docs/page-inventory.md is verified and its content was compared with the legacy URL. Build pages in inventory order until every row is verified."*

---

## 📊 Summary by Page Type

| Page Category | Total Count | Built (in `pages/`) | Remaining Todo |
| :--- | :---: | :---: | :---: |
| **Static Content Pages** | **22** | 9 | 13 |
| **Listing & Catalog Pages** | **23** | 2 | 21 |
| **Detail & Node Pages** | **17** | 3 | 14 |
| **TOTAL Internal HTML Pages** | **62** | **14** | **48** |
| **PDF Documents & Circulars** (Counted Separately) | **18** | — | — |
| **External & Partner Portals** (Counted Separately) | **12** | — | — |
| **TOTAL Discovered Web Resources** | **92** | — | — |

---

## 1. Internal HTML Pages Inventory

| # | Legacy URL | Page Title | Menu Path | Page Type | Planned Route | Status | Components Needed |
| :-: | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | [`https://cmet.gov.in/index.php/`](https://cmet.gov.in/index.php/) | Home | Centre for Materials for Electronics Technology | Top Level > Home | `static` | `/` | ✅ **built** | HomeHero, NoticeTicker, DGMessage, LabCards, RndThrustGrid, CoEHighlight, Seo |
| 2 | [`https://cmet.gov.in/index.php/node/3654`](https://cmet.gov.in/index.php/node/3654) | Centres & Laboratories Overview | Main Navigation > Centres | `listing` | `/centres` | ✅ **built** | PageHero, LabCards, Breadcrumbs, Seo |
| 3 | [`https://cmet.gov.in/index.php/pune`](https://cmet.gov.in/index.php/pune) | HQ cum Pune Laboratory | Main Navigation > Centres > Pune Laboratory | `detail` | `/centres/pune` | ✅ **built** | PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo |
| 4 | [`https://cmet.gov.in/index.php/hyderabad`](https://cmet.gov.in/index.php/hyderabad) | Hyderabad Laboratory | Main Navigation > Centres > Hyderabad Laboratory | `detail` | `/centres/hyderabad` | ✅ **built** | PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo |
| 5 | [`https://cmet.gov.in/index.php/thrissur`](https://cmet.gov.in/index.php/thrissur) | Thrissur Laboratory | Main Navigation > Centres > Thrissur Laboratory | `detail` | `/centres/thrissur` | ✅ **built** | PageHero, LabDetailSection, EquipmentList, ContactCard, Breadcrumbs, Seo |
| 6 | [`https://cmet.gov.in/index.php/search`](https://cmet.gov.in/index.php/search) | Search Results Portal | Header Search Dialog > Global Search | `listing` | `/search` | ✅ **built** | SearchInput, SearchFilters, SearchResultList, Pagination, Seo |
| 7 | [`https://cmet.gov.in/index.php/about-us`](https://cmet.gov.in/index.php/about-us) | About Us | C-MET Profile and History | Main Navigation > About Us | `static` | `/about` | ✅ **built** | StaticContentTemplate, PageHero, SidebarNav, Breadcrumbs, Seo |
| 8 | [`https://cmet.gov.in/index.php/about_vision_mission`](https://cmet.gov.in/index.php/about_vision_mission) | Vision and Mission | Main Navigation > About Us > Vision & Mission | `static` | `/about/vision-mission` | ✅ **built** | StaticContentTemplate, PageHero, SidebarNav, Breadcrumbs, Seo |
| 9 | [`https://cmet.gov.in/index.php/about_organization`](https://cmet.gov.in/index.php/about_organization) | Organization Chart and Governance | Main Navigation > About Us > Organization Chart | `static` | `/about/organization` | ✅ **built** | StaticContentTemplate, PageHero, OrgHierarchyImage, SidebarNav, Breadcrumbs, Seo |
| 10 | [`https://cmet.gov.in/index.php/staff`](https://cmet.gov.in/index.php/staff) | Manpower / Staff Directory (HQ, Pune, Hyd, Thrissur) | Main Navigation > About Us > Manpower | `listing` | `/about/staff` | ⏳ todo | PageHero, StaffDirectoryTable, FilterTabs, Avatar, Seo |
| 11 | [`https://cmet.gov.in/index.php/about_citizen_charter`](https://cmet.gov.in/index.php/about_citizen_charter) | Citizen Charter | Main Navigation > About Us > Citizen Charter | `static` | `/about/citizen-charter` | ✅ **built** | StaticContentTemplate, PageHero, SidebarNav, Breadcrumbs, Seo |
| 12 | [`https://cmet.gov.in/index.php/node/3653`](https://cmet.gov.in/index.php/node/3653) | General Information & Society Registration | Main Navigation > About Us > General Information | `static` | `/about/general-information` | ✅ **built** | StaticContentTemplate, PageHero, OfficersTable, SidebarNav, Breadcrumbs, Seo |
| 13 | [`https://cmet.gov.in/index.php/posh-act-2013`](https://cmet.gov.in/index.php/posh-act-2013) | POSH Act, 2013 Compliance & Committee | Main Navigation > About Us > POSH Act, 2013 | `static` | `/about/posh-act` | ✅ **built** | StaticContentTemplate, PageHero, DocumentList, SidebarNav, Breadcrumbs, Seo |
| 14 | [`https://cmet.gov.in/index.php/public-grievances`](https://cmet.gov.in/index.php/public-grievances) | Public Grievances & Redressal Mechanism | Main Navigation > About Us > Public Grievances | `static` | `/about/public-grievances` | ✅ **built** | StaticContentTemplate, PageHero, GrievanceOfficerTable, CPGRAMSLink, SidebarNav, Breadcrumbs, Seo |
| 15 | [`https://cmet.gov.in/index.php/website-certification`](https://cmet.gov.in/index.php/website-certification) | Website Certification & STQC Compliance | Main Navigation > About Us > Website Certification | `static` | `/about/website-certification` | ✅ **built** | StaticContentTemplate, PageHero, STQCBanner, SidebarNav, Breadcrumbs, Seo |
| 16 | [`https://cmet.gov.in/index.php/download`](https://cmet.gov.in/index.php/download) | Downloads & Official Application Forms | Main Navigation > About Us > Downloads | `listing` | `/downloads` | ⏳ todo | PageHero, DocumentTable, FilterByCategory, DownloadLink, Seo |
| 17 | [`https://cmet.gov.in/index.php/research-and-development`](https://cmet.gov.in/index.php/research-and-development) | Research & Development Overview | Main Navigation > R&D | `listing` | `/research` | ⏳ todo | PageHero, RndThrustGrid, LabFilter, Breadcrumbs, Seo |
| 18 | [`https://cmet.gov.in/index.php/node/3650`](https://cmet.gov.in/index.php/node/3650) | Integrated Electronics Packaging (LTCC) | Main Navigation > R&D > Integrated Electronics Packaging | `detail` | `/research/electronic-packaging` | ⏳ todo | PageHero, ThrustDetail, ProjectHighlights, PublicationsGrid, Seo |
| 19 | [`https://cmet.gov.in/index.php/rd_activities`](https://cmet.gov.in/index.php/rd_activities) | Electronic Waste and RoHS Compliance | Main Navigation > R&D > E-Waste & RoHS | `detail` | `/research/e-waste-rohs` | ⏳ todo | PageHero, ThrustDetail, PilotPlantSection, ProcessFlow, Seo |
| 20 | [`https://cmet.gov.in/index.php/rd_nanomaterials`](https://cmet.gov.in/index.php/rd_nanomaterials) | Nanomaterials and Advanced Quantum Devices | Main Navigation > R&D > Nanomaterials and Devices | `detail` | `/research/nanomaterials` | ⏳ todo | PageHero, ThrustDetail, FacilityCards, Seo |
| 21 | [`https://cmet.gov.in/index.php/rd_sensors_actuators`](https://cmet.gov.in/index.php/rd_sensors_actuators) | Piezo-Sensors and Actuators | Main Navigation > R&D > Sensors and Actuators | `detail` | `/research/sensors-actuators` | ⏳ todo | PageHero, ThrustDetail, PrototypeGallery, Seo |
| 22 | [`https://cmet.gov.in/index.php/rd_materials_renewable_energy`](https://cmet.gov.in/index.php/rd_materials_renewable_energy) | Materials for Renewable Energy & Energy Storage | Main Navigation > R&D > Materials for Renewable Energy | `detail` | `/research/renewable-energy` | ⏳ todo | PageHero, ThrustDetail, BatterySupercapSection, Seo |
| 23 | [`https://cmet.gov.in/index.php/rd_ultra_high`](https://cmet.gov.in/index.php/rd_ultra_high) | Ultra High Purity Materials & Metals | Main Navigation > R&D > Ultra High Purity Materials | `detail` | `/research/ultra-high-purity` | ⏳ todo | PageHero, ThrustDetail, PuritySpecTable, Seo |
| 24 | [`https://cmet.gov.in/index.php/dmrl-signs-mou-c-met`](https://cmet.gov.in/index.php/dmrl-signs-mou-c-met) | International & National Research Collaborations | Main Navigation > R&D > Research Collaborations | `static` | `/research/collaborations` | ⏳ todo | PageHero, InternationalMoUGrid, PartnerList, Seo |
| 25 | [`https://cmet.gov.in/index.php/services`](https://cmet.gov.in/index.php/services) | Services & Characterization Overview | Main Navigation > Services | `listing` | `/services` | ⏳ todo | PageHero, ServicesGrid, NABLBadge, PricingSummary, Seo |
| 26 | [`https://cmet.gov.in/index.php/rohs-services`](https://cmet.gov.in/index.php/rohs-services) | RoHS Testing Services (NABL Accredited Facility) | Main Navigation > Services > RoHS Testing Services | `detail` | `/services/rohs` | ⏳ todo | PageHero, NABLAccreditationBanner, SubstanceTable, TariffList, Seo |
| 27 | [`https://cmet.gov.in/index.php/services_analysis`](https://cmet.gov.in/index.php/services_analysis) | Materials Characterization and Analysis Services | Main Navigation > Services > Analysis Services | `detail` | `/services/analysis` | ⏳ todo | PageHero, AnalyticalTechniquesGrid, SampleSubmissionForm, Seo |
| 28 | [`https://cmet.gov.in/index.php/equipments-list`](https://cmet.gov.in/index.php/equipments-list) | Sophisticated Analytical Instrument Facility (SAIF) | Main Navigation > Services > Equipment List (SAIF) | `listing` | `/services/saif` | ⏳ todo | PageHero, EquipmentCatalog, BookingTerms, LabFilter, Seo |
| 29 | [`https://cmet.gov.in/index.php/services_consultancy`](https://cmet.gov.in/index.php/services_consultancy) | Industrial Consultancy & Problem Solving Services | Main Navigation > Services > Consultancy Services | `static` | `/services/consultancy` | ⏳ todo | PageHero, ConsultancyAreas, ClientTestimonials, RequestForm, Seo |
| 30 | [`https://cmet.gov.in/index.php/technology_services`](https://cmet.gov.in/index.php/technology_services) | Technology Incubation & Advisory Services | Main Navigation > Services > Technology Services | `static` | `/services/technology` | ⏳ todo | PageHero, IncubationOverview, FacilitiesOffered, ContactCard, Seo |
| 31 | [`https://cmet.gov.in/index.php/prototyping-facilities`](https://cmet.gov.in/index.php/prototyping-facilities) | Pilot Plant & Prototyping Facilities Overview | Main Navigation > Pilot Plants & Facilities | `listing` | `/facilities` | ⏳ todo | PageHero, FacilityGrid, LabTabs, EquipmentModal, Seo |
| 32 | [`https://cmet.gov.in/index.php/ltcc`](https://cmet.gov.in/index.php/ltcc) | Low Temperature Co-fired Ceramic (LTCC) Plant | Main Navigation > Pilot Plants & Facilities > LTCC | `detail` | `/facilities/ltcc` | ⏳ todo | PageHero, PlantOverview, CapabilitiesList, ProductShowcase, Seo |
| 33 | [`https://cmet.gov.in/index.php/microwave-substrats`](https://cmet.gov.in/index.php/microwave-substrats) | Microwave Substrates and Dielectrics Pilot Facility | Main Navigation > Pilot Plants & Facilities > Microwave Substrates | `detail` | `/facilities/microwave-substrates` | ⏳ todo | PageHero, SubstrateSpecs, ApplicationsList, ContactCard, Seo |
| 34 | [`https://cmet.gov.in/index.php/cmetfacilities`](https://cmet.gov.in/index.php/cmetfacilities) | Major Pilot Scale and Processing Equipment | Main Navigation > Pilot Plants & Facilities > C-MET Facilities | `listing` | `/facilities/cmet-facilities` | ⏳ todo | PageHero, EquipmentFilterGrid, SpecCards, DownloadBrochure, Seo |
| 35 | [`https://cmet.gov.in/index.php/node/3649`](https://cmet.gov.in/index.php/node/3649) | Centre of Excellence in E-Waste Management (Hyderabad) | Homepage Feature > CoE E-Waste Management | `detail` | `/facilities/coe-ewaste` | ⏳ todo | PageHero, CoESummary, TechnologyDemos, RecyclingStats, Seo |
| 36 | [`https://cmet.gov.in/index.php/products-list`](https://cmet.gov.in/index.php/products-list) | Products and Commercialized Devices | Main Navigation > Products & Technologies > Products | `listing` | `/products` | ⏳ todo | PageHero, ProductCatalog, SpecSheets, FilterChips, Seo |
| 37 | [`https://cmet.gov.in/index.php/eoi`](https://cmet.gov.in/index.php/eoi) | Technologies Available for Transfer / Expression of Interest | Main Navigation > Products & Technologies > Technologies for Transfer | `listing` | `/technologies` | ⏳ todo | PageHero, TechTransferCards, EoIModal, DownloadForm, Seo |
| 38 | [`https://cmet.gov.in/index.php/completed-projects`](https://cmet.gov.in/index.php/completed-projects) | Completed Research Projects Portfolio | Main Navigation > Products & Technologies > Completed Projects | `listing` | `/projects/completed` | ⏳ todo | PageHero, ProjectDataTable, YearFilter, SponsoringAgencyFilter, Seo |
| 39 | [`https://cmet.gov.in/index.php/ongoing-projects`](https://cmet.gov.in/index.php/ongoing-projects) | Ongoing Sponsored & Grant-in-Aid Projects | Main Navigation > Products & Technologies > Ongoing Projects | `listing` | `/projects/ongoing` | ⏳ todo | PageHero, ProjectDataTable, StatusFilter, LabChips, Seo |
| 40 | [`https://cmet.gov.in/index.php/journals`](https://cmet.gov.in/index.php/journals) | Publications and Peer-Reviewed Journals | Main Navigation > Publications | `listing` | `/publications` | ⏳ todo | PageHero, PublicationFilter, CitationList, BibTexExport, Seo |
| 41 | [`https://cmet.gov.in/index.php/journals#blocktabs-publications_patents-3`](https://cmet.gov.in/index.php/journals) | Patents Granted and Intellectual Property Portfolio | Main Navigation > Publications > Patents | `listing` | `/patents` | ⏳ todo | PageHero, PatentDataTable, FilterByYear, SearchBox, Seo |
| 42 | [`https://cmet.gov.in/index.php/tenders`](https://cmet.gov.in/index.php/tenders) | Active Tenders, Corrigenda and Procurement Notices | Main Navigation > Tenders | `listing` | `/tenders` | ⏳ todo | PageHero, DataTable, ActiveTendersList, DocumentList, Seo |
| 43 | [`https://cmet.gov.in/index.php/tenderarchival`](https://cmet.gov.in/index.php/tenderarchival) | Archived Tenders and Past Contracts | Main Navigation > Tenders > Tender Archival | `listing` | `/tenders/archive` | ⏳ todo | PageHero, DataTable, YearFilter, DocumentList, Seo |
| 44 | [`https://cmet.gov.in/index.php/node/4032`](https://cmet.gov.in/index.php/node/4032) | Requests for Proposal (RFP) | Main Navigation > Tenders > RFP | `detail` | `/rfp` | ⏳ todo | PageHero, DataTable, NoticeCard, DownloadPdf, Seo |
| 45 | [`https://cmet.gov.in/index.php/jobs`](https://cmet.gov.in/index.php/jobs) | Careers, Job Openings and Walk-in Interviews | Main Navigation > Careers | `listing` | `/careers` | ⏳ todo | PageHero, DataTable, NoticeCard, ApplicationFormLink, Seo |
| 46 | [`https://cmet.gov.in/index.php/internships`](https://cmet.gov.in/index.php/internships) | Student Internships, Dissertation and Training Programs | Main Navigation > Careers > Internships | `detail` | `/careers/internships` | ⏳ todo | PageHero, TrainingGuidelines, EligibilityCriteria, DownloadForm, Seo |
| 47 | [`https://cmet.gov.in/index.php/selected-candidates`](https://cmet.gov.in/index.php/selected-candidates) | Screened-in and Selected Candidates Results | Main Navigation > Careers > Selected Candidates | `listing` | `/careers/selected` | ⏳ todo | PageHero, DataTable, NotificationList, DownloadPdf, Seo |
| 48 | [`https://cmet.gov.in/index.php/job-archival`](https://cmet.gov.in/index.php/job-archival) | Recruitment and Career Notifications Archival | Main Navigation > Careers > Job Archival | `listing` | `/careers/archive` | ⏳ todo | PageHero, DataTable, YearFilter, DocumentList, Seo |
| 49 | [`https://cmet.gov.in/index.php/circulars-notifications-archival`](https://cmet.gov.in/index.php/circulars-notifications-archival) | Circulars, Office Orders and Notifications Archival | Footer Navigation > Circulars Archival | `listing` | `/notices/archive` | ⏳ todo | PageHero, DataTable, FilterTabs, SearchBox, Seo |
| 50 | [`https://cmet.gov.in/index.php/node/4047`](https://cmet.gov.in/index.php/node/4047) | Urgent Announcements & Walk-in Interview Notices | Homepage Marquee > Urgent Notices | `detail` | `/notices/urgent` | ⏳ todo | PageHero, NoticeCard, DocumentList, Breadcrumbs, Seo |
| 51 | [`https://cmet.gov.in/index.php/rti1-org`](https://cmet.gov.in/index.php/rti1-org) | Right to Information (RTI) Statutory Disclosures | Main Navigation > RTI | `listing` | `/rti` | ⏳ todo | PageHero, RTISubsectionsList, PIODirectoryTable, Seo |
| 52 | [`https://cmet.gov.in/index.php/contactus`](https://cmet.gov.in/index.php/contactus) | Contact Us | Headquarters, Pune, Hyderabad & Thrissur | Main Navigation > Contact Us | `static` | `/contact` | ⏳ todo | PageHero, LabAddressCards, GoogleMapEmbed, InquiryForm, Seo |
| 53 | [`https://cmet.gov.in/index.php/annual-report-views`](https://cmet.gov.in/index.php/annual-report-views) | Annual Reports and Institutional Publications | Footer Navigation / Homepage > Annual Reports | `listing` | `/annual-reports` | ⏳ todo | PageHero, DocumentGrid, YearFilter, DownloadButton, Seo |
| 54 | [`https://cmet.gov.in/index.php/sitemap`](https://cmet.gov.in/index.php/sitemap) | Sitemap | Hierarchical Navigation Index | Accessibility Bar / Footer > Sitemap | `static` | `/sitemap` | ⏳ todo | PageHero, HierarchicalTree, LinkIndex, Seo |
| 55 | [`https://cmet.gov.in/index.php/terms-and-conditions`](https://cmet.gov.in/index.php/terms-and-conditions) | Terms and Conditions | Footer Navigation > Terms and Conditions | `static` | `/terms-conditions` | ⏳ todo | PageHero, LegalText, PolicySection, Seo |
| 56 | [`https://cmet.gov.in/index.php/disclaimer`](https://cmet.gov.in/index.php/disclaimer) | Disclaimer Policy | Footer Navigation > Disclaimer | `static` | `/disclaimer` | ⏳ todo | PageHero, LegalText, PolicySection, Seo |
| 57 | [`https://cmet.gov.in/index.php/privacy-policy`](https://cmet.gov.in/index.php/privacy-policy) | Privacy Policy | Footer Navigation > Privacy Policy | `static` | `/privacy-policy` | ⏳ todo | PageHero, LegalText, PolicySection, Seo |
| 58 | [`https://cmet.gov.in/index.php/hyperlinking-policy`](https://cmet.gov.in/index.php/hyperlinking-policy) | Hyperlinking Policy | Footer Navigation > Hyperlinking Policy | `static` | `/hyperlinking-policy` | ⏳ todo | PageHero, LegalText, PolicySection, Seo |
| 59 | [`https://cmet.gov.in/index.php/copyright-policy`](https://cmet.gov.in/index.php/copyright-policy) | Copyright Policy | Footer Navigation > Copyright Policy | `static` | `/copyright-policy` | ⏳ todo | PageHero, LegalText, PolicySection, Seo |
| 60 | [`https://cmet.gov.in/index.php/accessibility`](https://cmet.gov.in/index.php/accessibility) | Accessibility Statement & Standards Compliance | Accessibility Bar / Footer > Accessibility Statement | `static` | `/accessibility` | ⏳ todo | PageHero, GIGWStatement, ControlsGuide, Seo |
| 61 | [`https://cmet.gov.in/index.php/help`](https://cmet.gov.in/index.php/help) | Help & Viewing Requirements | Footer Navigation > Help | `static` | `/help` | ⏳ todo | PageHero, FAQList, SearchGuide, Seo |
| 62 | [`https://cmet.gov.in/index.php/feedback`](https://cmet.gov.in/index.php/feedback) | Citizen & Industry Feedback | Footer Navigation > Feedback | `static` | `/feedback` | ⏳ todo | PageHero, FeedbackForm, CaptchaWidget, Seo |

---

## 2. PDF Documents & Official Circulars Register (Counted Separately: 18)

| # | Document Title / Name | Legacy File URL | Discovered From | Source Menu / Context |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Tender for Supply and Installation of Glove Box with Gas Purification System | [`Glove_Box_Tender_2024.pdf`](https://cmet.gov.in/sites/default/files/tenders/Glove_Box_Tender_2024.pdf) | [`https://cmet.gov.in/index.php/tenders`](https://cmet.gov.in/index.php/tenders) | Tenders > Active Tenders |
| 2 | Corrigendum I - E-Waste Pilot Plant Expansion Equipment | [`Corrigendum_I_EWaste_2024.pdf`](https://cmet.gov.in/sites/default/files/tenders/Corrigendum_I_EWaste_2024.pdf) | [`https://cmet.gov.in/index.php/tenders`](https://cmet.gov.in/index.php/tenders) | Tenders > Corrigenda |
| 3 | Expression of Interest (EoI) for Technology Transfer of Aerogel Supercapacitors | [`EoI_Aerogel_Supercapacitor_TechTransfer.pdf`](https://cmet.gov.in/sites/default/files/eoi/EoI_Aerogel_Supercapacitor_TechTransfer.pdf) | [`https://cmet.gov.in/index.php/eoi`](https://cmet.gov.in/index.php/eoi) | Products & Technologies > EoI |
| 4 | Application Form for Walk-in Interview of Junior Research Fellow (JRF) - Pune | [`Application_Form_JRF_Pune_2024.pdf`](https://cmet.gov.in/sites/default/files/recruitment/Application_Form_JRF_Pune_2024.pdf) | [`https://cmet.gov.in/index.php/jobs`](https://cmet.gov.in/index.php/jobs) | Careers > Active Openings |
| 5 | Notification for Project Associate I - Hyderabad Laboratory | [`Project_Associate_Hyd_Advt.pdf`](https://cmet.gov.in/sites/default/files/recruitment/Project_Associate_Hyd_Advt.pdf) | [`https://cmet.gov.in/index.php/jobs`](https://cmet.gov.in/index.php/jobs) | Careers > Active Openings |
| 6 | Results of Screened-in Candidates for Project Scientist II - Thrissur | [`Screened_Candidates_Thrissur_2024.pdf`](https://cmet.gov.in/sites/default/files/recruitment/Screened_Candidates_Thrissur_2024.pdf) | [`https://cmet.gov.in/index.php/selected-candidates`](https://cmet.gov.in/index.php/selected-candidates) | Careers > Selected Candidates |
| 7 | C-MET Citizen Charter Complete Policy Document | [`CMET_Citizen_Charter_Official.pdf`](https://cmet.gov.in/sites/default/files/documents/CMET_Citizen_Charter_Official.pdf) | [`https://cmet.gov.in/index.php/about_citizen_charter`](https://cmet.gov.in/index.php/about_citizen_charter) | About Us > Citizen Charter |
| 8 | RTI Act Section 4(1)(b) Proactive Disclosures Manual | [`CMET_RTI_Manual_17_Chapters.pdf`](https://cmet.gov.in/sites/default/files/rti/CMET_RTI_Manual_17_Chapters.pdf) | [`https://cmet.gov.in/index.php/rti1-org`](https://cmet.gov.in/index.php/rti1-org) | About Us > RTI Information |
| 9 | NABL Accreditation Certificate & Scope for RoHS Testing Laboratory | [`NABL_Certificate_RoHS_CMET.pdf`](https://cmet.gov.in/sites/default/files/services/NABL_Certificate_RoHS_CMET.pdf) | [`https://cmet.gov.in/index.php/rohs-services`](https://cmet.gov.in/index.php/rohs-services) | Services > RoHS Testing Services |
| 10 | Tariff & Testing Charges for RoHS Analysis (Lead, Cadmium, Mercury, CrVI) | [`RoHS_Testing_Tariff_Schedule.pdf`](https://cmet.gov.in/sites/default/files/services/RoHS_Testing_Tariff_Schedule.pdf) | [`https://cmet.gov.in/index.php/rohs-services`](https://cmet.gov.in/index.php/rohs-services) | Services > RoHS Testing Services |
| 11 | SAIF Equipment Booking Form & User Guidelines | [`SAIF_Equipment_Booking_Form.pdf`](https://cmet.gov.in/sites/default/files/services/SAIF_Equipment_Booking_Form.pdf) | [`https://cmet.gov.in/index.php/equipments-list`](https://cmet.gov.in/index.php/equipments-list) | Services > Equipment List (SAIF) |
| 12 | Internal Complaints Committee (ICC) Office Order - POSH Act | [`CMET_POSH_Committee_Order.pdf`](https://cmet.gov.in/sites/default/files/documents/CMET_POSH_Committee_Order.pdf) | [`https://cmet.gov.in/index.php/posh-act-2013`](https://cmet.gov.in/index.php/posh-act-2013) | About Us > POSH Act, 2013 |
| 13 | Annual Report 2022-2023 (English & Hindi) | [`CMET_Annual_Report_2022_2023.pdf`](https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2022_2023.pdf) | [`https://cmet.gov.in/index.php/node/3278`](https://cmet.gov.in/index.php/node/3278) | Publications > Annual Reports |
| 14 | Annual Report 2021-2022 (English & Hindi) | [`CMET_Annual_Report_2021_2022.pdf`](https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2021_2022.pdf) | [`https://cmet.gov.in/index.php/node/3278`](https://cmet.gov.in/index.php/node/3278) | Publications > Annual Reports |
| 15 | Annual Report 2020-2021 (English & Hindi) | [`CMET_Annual_Report_2020_2021.pdf`](https://cmet.gov.in/sites/default/files/annual_reports/CMET_Annual_Report_2020_2021.pdf) | [`https://cmet.gov.in/index.php/node/3278`](https://cmet.gov.in/index.php/node/3278) | Publications > Annual Reports |
| 16 | STQC Website Compliance Certificate (GIGW v2) | [`STQC_Certificate_CMET.pdf`](https://cmet.gov.in/sites/default/files/documents/STQC_Certificate_CMET.pdf) | [`https://cmet.gov.in/index.php/website-certification`](https://cmet.gov.in/index.php/website-certification) | About Us > Website Certification |
| 17 | Student Internship & Summer Dissertation Application Form | [`Internship_Application_Form.pdf`](https://cmet.gov.in/sites/default/files/careers/Internship_Application_Form.pdf) | [`https://cmet.gov.in/index.php/internships`](https://cmet.gov.in/index.php/internships) | Careers > Internships |
| 18 | Brochure: Centre of Excellence in E-Waste Management Hyderabad | [`CoE_EWaste_Brochure.pdf`](https://cmet.gov.in/sites/default/files/facilities/CoE_EWaste_Brochure.pdf) | [`https://cmet.gov.in/index.php/node/3649`](https://cmet.gov.in/index.php/node/3649) | Facilities > CoE E-Waste |

---

## 3. External Links & Government Portals (Counted Separately: 12)

| # | Link Anchor Text | Verified Target Destination URL | Host Domain | HTTP Status | Status Notes | Discovered From |
| :-: | :--- | :--- | :--- | :---: | :--- | :--- |
| 1 | Ministry of Electronics and Information Technology (MeitY) | [`https://www.meity.gov.in/`](https://www.meity.gov.in/) | `meity.gov.in` | 302 -> 200 | Active, official parent ministry portal | Homepage Footer |
| 2 | National Portal of India | [`https://www.india.gov.in/`](https://www.india.gov.in/) | `india.gov.in` | 302 -> 200 | Active, single window national gateway | Homepage Footer |
| 3 | Central Public Grievance Redress and Monitoring System (CPGRAMS) | [`https://pgportal.gov.in/`](https://pgportal.gov.in/) | `pgportal.gov.in` | 301 -> 200 | Active, official grievance redressal portal | Homepage Footer / Grievances |
| 4 | Right to Information Online (RTI Online Portal) | [`https://rtionline.gov.in/`](https://rtionline.gov.in/) | `rtionline.gov.in` | 200 OK | Active, statutory RTI filing portal | Homepage Footer / RTI |
| 5 | Central Vigilance Commission (CVC) | [`https://portal.cvc.gov.in/`](https://portal.cvc.gov.in/) | `portal.cvc.gov.in` | 301 -> 200 | Active, national vigilance governance | Homepage Footer |
| 6 | India Code: Digital Repository of All Central & State Acts | [`https://www.indiacode.nic.in/`](https://www.indiacode.nic.in/) | `indiacode.nic.in` | 302 -> 200 | Active, official legislative repository | Homepage Footer |
| 7 | National Webmail Portal (mail.gov.in / Kavach) | [`https://mail.gov.in/`](https://mail.gov.in/) | `mail.gov.in` | 301 -> 200 | Active, NIC secure mail for govt officials | Homepage Footer |
| 8 | MyGov: Citizen Engagement Platform | [`https://www.mygov.in/`](https://www.mygov.in/) | `mygov.in` | 200 OK | Active, government citizen engagement | Homepage Footer |
| 9 | Har Ghar Tiranga National Campaign | [`https://harghartiranga.com/`](https://harghartiranga.com/) | `harghartiranga.com` | 200 OK | Active, national Azadi ka Amrit Mahotsav initiative | Homepage Hero Banner |
| 10 | RoHS Testing Services Dedicated Lab Portal | [`https://www.rohs-cmet.in/`](https://www.rohs-cmet.in/) | `rohs-cmet.in` | 200 OK | Active, C-MET NABL accredited RoHS lab web portal | RoHS Services Page |
| 11 | ESDM Skill Development Scheme (DeitY Legacy) | [`https://esdm-skill.deity.gov.in/`](https://esdm-skill.deity.gov.in/) | `deity.gov.in` | Inactive (Timeout) | Legacy DeitY domain lapsed; scheme now integrated into MeitY Digital India skills | Homepage Footer |
| 12 | Green Electronics Initiative (Greene) | [`http://greene.gov.in/`](http://greene.gov.in/) | `greene.gov.in` | Inactive (Timeout) | Legacy 2014-2015 MeitY e-waste awareness campaign; server/domain is inactive/lapsed | Homepage Footer / CoE E-Waste |

---

## 4. Implementation Status & Inventory Execution Order

### Built Routes (Phase 1 Frontend Prototype: 9 Routes)
1. `/` (`pages/index.js`) — Official Homepage (National identity strip, MegaMenu, 14-slide hero carousel, 3-card Latest Information bar, DG Message, R&D thrust areas grid, 3 Centre cards, RoHS and CoE E-Waste banners, active tenders quick view, 8 statutory quick links, Footer).
2. `/centres` (`pages/centres/index.js`) — Laboratories listing page with Pune HQ, Hyderabad, and Thrissur lab cards.
3. `/centres/pune` (`pages/centres/[slug].js`) — Pune HQ cum Laboratory detail page (LTCC, Nanomaterials, equipment list, contacts).
4. `/centres/hyderabad` (`pages/centres/[slug].js`) — Hyderabad Laboratory detail page (Ultra High Purity Materials, RoHS, contacts).
5. `/centres/thrissur` (`pages/centres/[slug].js`) — Thrissur Laboratory detail page (Electronic Ceramics, Microwave Dielectrics, contacts).
6. `/search` (`pages/search.js`) — Full-featured faceted search page with Fuse.js client indexing and query filters.
7. `/about` (`pages/about/index.js`) — About C-MET profile, history, core activities, and societal mandate.
8. `/about/vision-mission` (`pages/about/vision-mission.js`) — Vision, Mission, and Core Institutional Values.
9. `/about/organization` (`pages/about/organization.js`) — Organization hierarchy chart, Governing Council, and leadership structure.

### Remaining Routes (To be built in inventory order):
1. **About Section Remaining**: `/about/staff`, `/about/citizen-charter`, `/about/general-information`, `/about/posh-act`, `/about/public-grievances`, `/about/website-certification`.
2. **RTI Mandatory Disclosures**: `/rti` (Section 4(1)(b) disclosures, PIOs, Appellate Authorities).
3. **Research Thrust Areas**: `/research`, `/research/electronic-packaging`, `/research/e-waste-rohs`, `/research/nanomaterials`, `/research/sensors-actuators`, `/research/renewable-energy`, `/research/ultra-high-purity`, `/research/collaborations`.
4. **Services & Testing**: `/services`, `/services/rohs`, `/services/saif`, `/services/analysis`, `/services/consultancy`, `/services/technology`.
5. **Pilot Plants & Facilities**: `/facilities`, `/facilities/ltcc`, `/facilities/microwave-substrates`, `/facilities/cmet-facilities`, `/facilities/coe-ewaste`.
6. **Products & Technologies**: `/products`, `/technologies`, `/projects/completed`, `/projects/ongoing`, `/publications`, `/patents`.
7. **Tenders & Notices**: `/tenders`, `/tenders/archive`, `/rfp`, `/careers`, `/careers/internships`, `/careers/selected`, `/careers/archive`, `/notices/archive`, `/notices/urgent`.
8. **Legal & Institutional**: `/contact`, `/annual-reports`, `/sitemap`, `/terms-conditions`, `/disclaimer`, `/privacy-policy`, `/hyperlinking-policy`, `/copyright-policy`, `/accessibility`, `/help`, `/feedback`.

---

## 5. Phase 1B Route Parity Update (Verified Routes)

All Phase 1B public routes in `lib/navigation.js` (`ALL_PORTAL_ROUTES`), dynamic `[slug]` detail routes (`/tenders/[slug]`, `/jobs/[slug]`, `/expression-of-interest/[slug]`, `/rfp/[slug]`, `/projects/[slug]`, `/products/[slug]`), legacy redirects in `next.config.js`, and Admin CMS routes (`/admin/login`, `/admin`) are now implemented and verified against Jest tests and production `next build`.
