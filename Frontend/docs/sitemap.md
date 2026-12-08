# C-MET Website Sitemap & Route Map

> Legacy Site crawled: [https://cmet.gov.in/](https://cmet.gov.in/)  
> Organisation: Centre for Materials for Electronics Technology (C-MET), MeitY, Govt. of India  
> Framework: Next.js (Pages Router, JavaScript ES2022) + Material UI (MUI v6)

---

## 1. Information Architecture (Menu Hierarchy)

```
[Accessibility & Utility Toolbar]
 ├── Skip to Main Content (#main-content)
 ├── Font Size Controls (A- / A / A+)
 ├── Contrast Toggle (Normal / High Contrast)
 ├── Language Switcher (English / हिन्दी)
 └── Search Trigger (Ctrl+K Dialog)

[National Header / Branding Strip]
 ├── Government of India Emblem (Emblem of India)
 ├── Ministry of Electronics and Information Technology (MeitY)
 ├── C-MET Official Logo & Bilingual Identity
 └── Social Media & National Portal Links

[Main Navigation MegaMenu]
 ├── Home (/)
 │    ├── Hero Banner Carousel
 │    ├── Urgent Announcements / Notices Ticker (Marquee with Pause)
 │    ├── Message from the Director General
 │    ├── Latest Information (Jobs, Tenders, EoI Cards)
 │    ├── R&D Thrust Areas Grid / Accordion
 │    ├── Three Centres (Pune HQ, Hyderabad, Thrissur)
 │    ├── Special Initiatives: RoHS Testing Facility & CoE in E-Waste Management
 │    ├── Quick Stats & Milestone Highlights
 │    └── Photo & Video Gallery Preview
 │
 ├── About Us (/about)
 │    ├── About C-MET Overview (/about)
 │    ├── Vision & Mission (/about/vision-mission)
 │    ├── Organization Chart & Governance (/about/organization)
 │    ├── Leadership & Staff / Manpower (/about/staff)
 │    │    ├── Director General's Office
 │    │    ├── Headquarters & Pune Staff
 │    │    ├── Hyderabad Staff
 │    │    └── Thrissur Staff
 │    ├── Citizen Charter (/about/citizen-charter)
 │    ├── General Information (/about/general-information)
 │    ├── POSH Act, 2013 Compliance (/about/posh-act)
 │    ├── Public Grievances Portal Link & Officers (/about/public-grievances)
 │    ├── RTI Mandatory Disclosures (/rti)
 │    ├── Website Certification & GIGW Compliance (/about/website-certification)
 │    └── Downloads & Official Forms (/downloads)
 │
 ├── Centres & Laboratories (/centres)
 │    ├── Overview of C-MET Centres (/centres)
 │    ├── HQ cum Pune Laboratory (/centres/pune)
 │    │    ├── Core Specialisations (Electronics Packaging, Sensors, Renewable Energy)
 │    │    ├── Specialised Facilities & Equipment
 │    │    └── Contact & Location Map
 │    ├── Hyderabad Laboratory (/centres/hyderabad)
 │    │    ├── Core Specialisations (Ultra Pure Materials, Semiconductor Chemicals, Recycling)
 │    │    ├── Specialised Facilities & Equipment
 │    │    └── Contact & Location Map
 │    └── Thrissur Laboratory (/centres/thrissur)
 │         ├── Core Specialisations (Electronic Ceramics, Microwave Dielectrics, Aerogels)
 │         ├── Specialised Facilities & Equipment
 │         └── Contact & Location Map
 │
 ├── Research & Development (/research)
 │    ├── R&D Thrust Areas Overview (/research)
 │    ├── Integrated Electronics Packaging & LTCC (/research/electronic-packaging)
 │    ├── Electronic Waste & RoHS Compliance (/research/e-waste-rohs)
 │    ├── Nanomaterials & Advanced Devices (/research/nanomaterials)
 │    ├── Piezo-Sensors & Actuators (/research/sensors-actuators)
 │    ├── Materials for Renewable Energy & Energy Storage (/research/renewable-energy)
 │    ├── Ultra High Purity Materials & Metals (/research/ultra-high-purity)
 │    └── International Research Collaborations (/research/collaborations)
 │
 ├── Services (/services)
 │    ├── Testing & Analytical Services Overview (/services)
 │    ├── RoHS Testing Services (NABL Accredited Facility) (/services/rohs)
 │    │    ├── IEC 62321 Testing Protocols
 │    │    ├── Testable Substances (Pb, Cd, Hg, Cr6+, PBB, PBDE, Phthalates)
 │    │    ├── Sample Submission Procedure & Tariff
 │    │    └── NABL Accreditation Scope
 │    ├── Analysis Services (/services/analysis)
 │    ├── Sophisticated Analytical Instrument Facility - SAIF (/services/saif)
 │    ├── Consultancy Services (/services/consultancy)
 │    └── Technology Incubation & Advisory Services (/services/technology)
 │
 ├── Pilot Plants & Facilities (/facilities)
 │    ├── Pilot Plant & Prototyping Facilities (/facilities)
 │    ├── Low Temperature Co-fired Ceramic (LTCC) Technology (/facilities/ltcc)
 │    ├── Microwave Substrates & Dielectrics (/facilities/microwave-substrates)
 │    ├── Centre of Excellence (CoE) in E-Waste Management (/facilities/coe-ewaste)
 │    └── Major Characterisation & Pilot Equipment (/facilities/cmet-facilities)
 │
 ├── Products & Technologies (/products)
 │    ├── Commercialised Products & Devices (/products)
 │    ├── Technologies Available for Transfer / EoI (/technologies)
 │    ├── Ongoing Research Projects (/projects/ongoing)
 │    ├── Completed Projects (/projects/completed)
 │    └── Publications & Intellectual Property (/publications)
 │         ├── Peer-Reviewed Journals (/publications/journals)
 │         ├── Patents Granted & Filed (/publications/patents)
 │         └── Books, Chapters & Proceedings (/publications/proceedings)
 │
 ├── Careers & Opportunities (/jobs)
 │    ├── Active Job Openings & Walk-in Interviews (/jobs)
 │    ├── Student Internships & Dissertation Projects (/jobs/internships)
 │    ├── Screened-in & Selected Candidates Lists (/jobs/selected)
 │    └── Careers Archival (/archival/jobs)
 │
 ├── Notices, Tenders & Procurement (/tenders)
 │    ├── Active Tenders & Corrigenda (/tenders)
 │    ├── Expression of Interest (EoI) (/eoi)
 │    ├── Requests for Proposal (RFP) (/rfp)
 │    ├── Tenders Archival (/archival/tenders)
 │    └── Circulars & Notifications Archival (/archival/circulars)
 │
 ├── Right to Information - RTI (/rti)
 │    ├── Statutory Disclosure under Section 4(1)(b) (/rti)
 │    ├── Public Information Officers (PIOs) & First Appellate Authority
 │    └── RTI Application Guidelines & Online Portal Links
 │
 ├── Media & Events (/news)
 │    ├── News & Press Releases (/news)
 │    ├── Events, Seminars & Workshops (/events)
 │    └── Photo & Video Gallery (/gallery)
 │
 ├── Contact Us (/contact)
 │    ├── Pune Headquarters Directory
 │    ├── Hyderabad Laboratory Directory
 │    ├── Thrissur Laboratory Directory
 │    ├── Interactive Map Embed
 │    └── Citizen & Industry Feedback Form
 │
 └── Website Policies & Footer Links
      ├── Website Policies (/policies)
      ├── Privacy Policy (/privacy-policy)
      ├── Terms & Conditions (/terms)
      ├── Disclaimer (/disclaimer)
      ├── Hyperlinking Policy (/hyperlinking-policy)
      ├── Copyright Policy (/copyright-policy)
      ├── Accessibility Statement (/accessibility)
      ├── Sitemap (/sitemap)
      ├── Help & Viewing Requirements (/help)
      └── Useful Links (MeitY, India.gov.in, MyGov, RTI Online, Greene.gov.in)
```

---

## 2. Detailed Route Map (Next.js Pages Router)

| No. | URL Route (`pages/`)           | Page Type        | Template / Layout                                  | Content Source (`/data`)                                                                            | Priority |
| --- | ------------------------------ | ---------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------- |
| 1   | `/`                            | Home             | `HomeLayout` (Slider, Ticker, DG, Cards, Labs)     | `hero-slides.json`, `announcements.json`, `director-message.json`, `centres.json`, `rnd-areas.json` | P0       |
| 2   | `/about`                       | Static Content   | `ContentLayout` (Profile, History, Vision)         | `about.json`                                                                                        | P0       |
| 3   | `/about/vision-mission`        | Static Content   | `ContentLayout` (Mandate, Goals)                   | `about.json`                                                                                        | P1       |
| 4   | `/about/organization`          | Static + Diagram | `ContentLayout` (Org Tree, Governance)             | `organization.json`                                                                                 | P1       |
| 5   | `/about/staff`                 | Searchable Table | `TableLayout` (Tabs: HQ, Pune, Hyd, Thrissur)      | `staff.json`                                                                                        | P1       |
| 6   | `/about/citizen-charter`       | Document View    | `ContentLayout` (Commitments, Timelines)           | `citizen-charter.json`                                                                              | P2       |
| 7   | `/about/general-information`   | Static Content   | `ContentLayout` (Registration, Mandate)            | `about.json`                                                                                        | P2       |
| 8   | `/about/posh-act`              | Compliance View  | `ContentLayout` (ICC Committee, Contacts)          | `posh-act.json`                                                                                     | P2       |
| 9   | `/about/public-grievances`     | Compliance View  | `ContentLayout` (CPGRAMS link, Officers)           | `grievances.json`                                                                                   | P2       |
| 10  | `/about/website-certification` | Compliance       | `ContentLayout` (GIGW, STQC Cert)                  | `compliance.json`                                                                                   | P2       |
| 11  | `/centres`                     | Listing          | `CardsGrid` (3 Centres overview)                   | `centres.json`                                                                                      | P0       |
| 12  | `/centres/[slug]`              | Detail Page      | `CentreDetailLayout` (Pune, Hyd, Thrissur)         | `centres.json`                                                                                      | P0       |
| 13  | `/research`                    | Listing          | `CardsGrid` (6 Thrust areas + International)       | `rnd-areas.json`                                                                                    | P0       |
| 14  | `/research/[slug]`             | Detail Page      | `ResearchDetailLayout` (LTCC, E-waste, Sensors...) | `rnd-areas.json`                                                                                    | P0       |
| 15  | `/services`                    | Listing          | `ServicesLayout` (RoHS, SAIF, Analysis)            | `services.json`                                                                                     | P0       |
| 16  | `/services/rohs`               | Feature Service  | `RoHSLayout` (NABL scope, parameters, tariffs)     | `rohs-services.json`                                                                                | P0       |
| 17  | `/services/saif`               | Equipment List   | `TableLayout` (Instruments, specs, booking)        | `saif-equipment.json`                                                                               | P1       |
| 18  | `/services/analysis`           | Service Detail   | `ContentLayout` (Analytical capabilities)          | `services.json`                                                                                     | P1       |
| 19  | `/facilities`                  | Listing          | `CardsGrid` (Pilot plants, LTCC, Substrates)       | `facilities.json`                                                                                   | P1       |
| 20  | `/facilities/ltcc`             | Feature Pilot    | `FacilityDetailLayout` (LTCC plant, products)      | `facilities.json`                                                                                   | P1       |
| 21  | `/facilities/coe-ewaste`       | Feature Centre   | `CoELayout` (MeitY/GoT initiative, plant, tech)    | `coe-ewaste.json`                                                                                   | P0       |
| 22  | `/products`                    | Filterable Grid  | `ProductGrid` (Materials, components)              | `products.json`                                                                                     | P1       |
| 23  | `/technologies`                | Listing + EoI    | `TechTransferLayout` (Know-how available, TRL)     | `technologies.json`                                                                                 | P1       |
| 24  | `/projects/ongoing`            | Table List       | `TableLayout` (Sponsored, Grant-in-aid)            | `projects-ongoing.json`                                                                             | P2       |
| 25  | `/projects/completed`          | Table List       | `TableLayout` (Completed projects history)         | `projects-completed.json`                                                                           | P2       |
| 26  | `/publications`                | Tabbed Archive   | `PublicationsLayout` (Journals, Patents, Books)    | `publications.json`, `patents.json`                                                                 | P1       |
| 27  | `/jobs`                        | Dynamic Table    | `NoticeTable` (Active walk-in, deadlines, PDFs)    | `jobs.json`                                                                                         | P0       |
| 28  | `/jobs/internships`            | Detail Page      | `ContentLayout` (UG/PG training policy, forms)     | `internships.json`                                                                                  | P1       |
| 29  | `/jobs/selected`               | Document List    | `TableLayout` (Screened-in & selected lists)       | `selected-candidates.json`                                                                          | P1       |
| 30  | `/tenders`                     | Filterable Table | `TenderTable` (Ref no, description, date, PDF)     | `tenders.json`                                                                                      | P0       |
| 31  | `/eoi`                         | Table List       | `NoticeTable` (Expression of Interest notices)     | `eoi.json`                                                                                          | P1       |
| 32  | `/rfp`                         | Table List       | `NoticeTable` (Request for Proposals)              | `rfp.json`                                                                                          | P1       |
| 33  | `/rti`                         | Statutory Page   | `RtiAccordionLayout` (17 manuals, PIO list)        | `rti.json`                                                                                          | P1       |
| 34  | `/news`                        | Feed / Cards     | `NewsLayout` (Press releases, event coverage)      | `news.json`                                                                                         | P2       |
| 35  | `/gallery`                     | Media Grid       | `GalleryLayout` (Photos with lightbox, Videos)     | `gallery.json`                                                                                      | P2       |
| 36  | `/contact`                     | Form + Maps      | `ContactLayout` (3 Lab contacts, enquiry form)     | `contact.json`                                                                                      | P0       |
| 37  | `/sitemap`                     | Accessible Tree  | `SitemapLayout` (Full clickable HTML sitemap)      | Auto-generated                                                                                      | P1       |
| 38  | `/policies`                    | Legal Content    | `ContentLayout` (Website policies collection)      | `policies.json`                                                                                     | P2       |
| 39  | `/privacy-policy`              | Legal Content    | `ContentLayout` (Data handling, cookies)           | `policies.json`                                                                                     | P2       |
| 40  | `/terms`                       | Legal Content    | `ContentLayout` (Terms & conditions)               | `policies.json`                                                                                     | P2       |
| 41  | `/disclaimer`                  | Legal Content    | `ContentLayout` (Govt disclaimer)                  | `policies.json`                                                                                     | P2       |
| 42  | `/accessibility`               | Statement        | `ContentLayout` (WCAG 2.1 AA, GIGW compliance)     | `accessibility.json`                                                                                | P1       |
| 43  | `/search`                      | Full Search UI   | `SearchPage` (Fuse.js results, filters, facets)    | Client-side index                                                                                   | P1       |
| 44  | `/archival/[category]`         | Filterable Table | `ArchiveLayout` (Past tenders, past jobs)          | `archival.json`                                                                                     | P2       |
| 45  | `/api/chat`                    | AI Endpoint      | Edge/Node route (Gemini/Groq/OpenRouter/mock)      | Retrieval context                                                                                   | P1       |
