# C-MET Content Model & Data Inventory

> Defines data structures, JSDoc typings, relationships, and JSON schema files stored in `/data` for the C-MET frontend.  
> Following Rule §5: Plain JavaScript with JSDoc `@typedef`, validated via runtime guards in `/lib/api`.

---

## 1. Data Schema Architecture

```
/data
  ├── site-meta.json             # Global site metadata, national links, helpline
  ├── hero-slides.json           # Home slider banners
  ├── announcements.json         # Ticker marquee & urgent notices
  ├── director-message.json      # Director General's address & bio
  ├── centres.json               # Pune HQ, Hyderabad, Thrissur profiles
  ├── rnd-areas.json             # 6 primary thrust areas + international collaborations
  ├── services.json              # Testing, analysis, SAIF, consultancy
  ├── rohs-services.json         # Dedicated RoHS NABL facility specifications
  ├── coe-ewaste.json            # Centre of Excellence in E-Waste Management
  ├── facilities.json            # Pilot plants (LTCC, microwave substrates, clean rooms)
  ├── saif-equipment.json        # Characterisation instruments catalog
  ├── tenders.json               # Active & recent procurement notices
  ├── jobs.json                  # Recruitment, walk-in interviews, internships
  ├── selected-candidates.json   # Screening results & shortlisted candidates
  ├── products.json              # Developed materials, devices, prototypes
  ├── technologies.json          # Technologies available for commercial transfer / EoI
  ├── publications.json          # Peer-reviewed journal papers
  ├── patents.json               # Filed and granted patents
  ├── projects-ongoing.json      # Sponsored & Grant-in-aid ongoing R&D
  ├── projects-completed.json    # Successfully completed projects history
  ├── staff.json                 # Scientists, technical staff, administration
  ├── organization.json          # Governing council, executive hierarchy
  ├── rti.json                   # Section 4(1)(b) disclosures & PIO details
  ├── news.json                  # Press releases, achievements, events
  ├── gallery.json               # Photographic and video archives
  ├── contact.json               # Comprehensive directory for 3 centres
  └── policies.json              # Legal, privacy, terms, copyright, hyperlinking
```

---

## 2. Content Entity Specifications

### 2.1 Hero Slides (`hero-slides.json`)

```javascript
/**
 * @typedef {Object} HeroSlide
 * @property {string} id - Unique slide identifier
 * @property {string} title - Slide heading (e.g. "Low Temperature Co-Fired Ceramic (LTCC)")
 * @property {string} [subtitle] - Short descriptive caption
 * @property {string} imageUrl - Path to image in /public/images/hero/
 * @property {string} [imageAlt] - Accessible descriptive alt text
 * @property {string} [ctaText] - Action button label (e.g. "Explore Facility")
 * @property {string} [ctaLink] - Internal route or external URL
 * @property {number} order - Sort sequence index
 * @property {boolean} active - Visibility toggle
 */
```

### 2.2 Announcements & Notices Ticker (`announcements.json`)

```javascript
/**
 * @typedef {Object} Announcement
 * @property {string} id - Notice ID
 * @property {string} title - Headline text
 * @property {string} category - "Tender" | "Job" | "EoI" | "RFP" | "General" | "Corrigendum"
 * @property {string} publishDate - ISO Date string (YYYY-MM-DD)
 * @property {string} [expiryDate] - ISO Date string when notice expires
 * @property {string} [linkUrl] - Destination URL or PDF path
 * @property {boolean} isNew - Badge flag ("NEW" animated marker)
 * @property {boolean} isUrgent - High priority highlight
 * @property {string} [centre] - "Pune" | "Hyderabad" | "Thrissur" | "HQ" | "All"
 */
```

### 2.3 Director General's Desk (`director-message.json`)

```javascript
/**
 * @typedef {Object} DirectorMessage
 * @property {string} name - "Dr. R. Ratheesh"
 * @property {string} designation - "Director General"
 * @property {string} organisation - "Centre for Materials for Electronics Technology (C-MET)"
 * @property {string} photoUrl - Path to portrait image
 * @property {string} greeting - "A warm welcome to Centre for Materials for Electronics Technology (C-MET)"
 * @property {string[]} bodyParagraphs - Comprehensive multi-paragraph welcome message
 * @property {string} signoff - "R. Ratheesh, Director General"
 * @property {string} date - Last revised date
 */
```

### 2.4 Laboratories / Centres (`centres.json`)

```javascript
/**
 * @typedef {Object} CentreContact
 * @property {string} address - Full physical postal address
 * @property {string} pin - Postal PIN code
 * @property {string[]} phones - Contact phone numbers
 * @property {string[]} faxes - Fax numbers
 * @property {string} email - Official contact email
 * @property {string} coordinates - Latitude, Longitude for map embed
 */

/**
 * @typedef {Object} Centre
 * @property {string} id - "pune" | "hyderabad" | "thrissur"
 * @property {string} name - Full centre title (e.g. "HQ cum Pune Laboratory")
 * @property {string} shortName - "C-MET Pune"
 * @property {string} role - "Headquarters & R&D Laboratory" | "R&D Laboratory"
 * @property {string} centreHead - Name & designation of Centre Head
 * @property {string} imageUrl - Facility facade photograph
 * @property {string} overview - Comprehensive description of the laboratory
 * @property {string[]} coreThrustAreas - Key research specialisations
 * @property {string[]} majorFacilities - Highlighted equipment & pilot lines
 * @property {CentreContact} contact - Contact directory details
 */
```

### 2.5 R & D Thrust Areas (`rnd-areas.json`)

```javascript
/**
 * @typedef {Object} ResearchArea
 * @property {string} id - Slug (e.g. "electronic-packaging", "e-waste-rohs", "nanomaterials")
 * @property {string} title - Division title
 * @property {string} summary - 2-line executive summary for cards
 * @property {string} detailedDescription - Full markdown/HTML background
 * @property {string[]} associatedCentres - ["pune", "hyderabad", "thrissur"]
 * @property {string[]} keyCapabilities - Bulleted technologies & processes
 * @property {string[]} achievements - Notable milestones and transfers
 * @property {string} [leadScientist] - Coordinator name
 * @property {string} imageUrl - Cover illustration
 */
```

### 2.6 RoHS Testing Facility (`rohs-services.json`)

```javascript
/**
 * @typedef {Object} RoHSParameter
 * @property {string} substance - "Lead (Pb)", "Cadmium (Cd)", "Mercury (Hg)", "Hexavalent Chromium (Cr6+)", etc.
 * @property {string} testMethod - Relevant IEC 62321 test standard clause
 * @property {string} detectionLimit - Limit of Detection (LOD) in ppm
 * @property {string} regulatoryLimit - Permissible limit under E-Waste Rules
 */

/**
 * @typedef {Object} RoHSServiceModel
 * @property {string} facilityName - "Restriction of Hazardous Substances (RoHS) Testing Facility"
 * @property {string} accreditation - "NABL Accredited Laboratory as per ISO/IEC 17025"
 * @property {string} certificateNumber - NABL Certificate details & validity
 * @property {string} scopeOverview - Coverage across electronic products & components
 * @property {RoHSParameter[]} parameters - List of tested toxic substances & standards
 * @property {string[]} sampleRequirements - Guidelines on sample preparation, weight, packing
 * @property {string} submissionProcedure - Step-by-step submission & turnaround timeline
 * @property {string} tariffSchedulePdf - Relative URL to testing charges schedule
 * @property {CentreContact} contactPerson - Nodal officer for RoHS test requests
 */
```

### 2.7 Centre of Excellence in E-Waste (`coe-ewaste.json`)

```javascript
/**
 * @typedef {Object} CoEEwasteModel
 * @property {string} title - "Centre of Excellence (CoE) in E-Waste Management"
 * @property {string} partners - "MeitY, Government of India & Government of Telangana"
 * @property {string} location - "C-MET Hyderabad"
 * @property {string} missionStatement - Self-sustaining ecosystem for circular economy
 * @property {string[]} objectives - 5 core goals (translation, training, incubation, standards)
 * @property {string[]} pilotPlants - Operational demonstration recycling plants (PCB, Li-ion, Solar cells)
 * @property {string[]} technologiesDeveloped - Patented and transferable e-waste recycling processes
 * @property {string[]} trainingPrograms - Human resource capacity building modules
 * @property {string} contactEmail - Dedicated CoE enquiry address
 */
```

### 2.8 Procurement & Tenders (`tenders.json`)

```javascript
/**
 * @typedef {Object} TenderDocument
 * @property {string} fileName - Document display title
 * @property {string} fileUrl - Absolute or relative path to PDF
 * @property {string} [fileSize] - Formatted file size (e.g. "1.2 MB")
 * @property {string} [docType] - "Tender Notice" | "Corrigendum" | "Technical Specs" | "BOQ"
 */

/**
 * @typedef {Object} Tender
 * @property {string} id - System ID
 * @property {string} tenderNo - Reference string (e.g. "PN/ADM/TEN/002/2026")
 * @property {string} title - Tender subject / item description
 * @property {string} description - Detailed scope of work / goods
 * @property {string} centre - "Pune" | "Hyderabad" | "Thrissur" | "HQ"
 * @property {string} publishDate - ISO Date (YYYY-MM-DD)
 * @property {string} closingDate - ISO Date + Time for bid submission
 * @property {string} [openingDate] - Technical bid opening timestamp
 * @property {string} status - "Active" | "Extended" | "Closed" | "Retendered" | "Archived"
 * @property {TenderDocument[]} documents - Associated PDF files
 * @property {string[]} [corrigenda] - References to issued amendments
 */
```

### 2.9 Jobs & Recruitment (`jobs.json`)

```javascript
/**
 * @typedef {Object} JobOpening
 * @property {string} id - Unique recruitment notice ID
 * @property {string} advtNo - Official advertisement reference (e.g. "CMET/TH/ADM/06/2026")
 * @property {string} postName - Job title (e.g. "Scientist B", "Scientific Assistant-IV", "Project Associate")
 * @property {string} centre - "Pune" | "Hyderabad" | "Thrissur"
 * @property {number} vacancies - Number of positions
 * @property {string} employmentType - "Regular" | "Contract / Project-based" | "Walk-in Interview"
 * @property {string} publishDate - ISO Date
 * @property {string} lastDate - Closing date or walk-in interview date
 * @property {string} [interviewVenue] - Physical location for walk-in
 * @property {string} detailedAdvtPdf - Link to official notification PDF
 * @property {string} [applicationFormDoc] - Application proforma file
 * @property {string} [screenedListUrl] - Link to results / screened-in candidates
 * @property {boolean} isActive - Active or expired listing
 */
```

### 2.10 Staff & Manpower (`staff.json`)

```javascript
/**
 * @typedef {Object} StaffMember
 * @property {string} empId - Official employee ID number
 * @property {string} name - Staff full name with title
 * @property {string} designation - Position (e.g. "Scientist F", "Centre Head", "Registrar")
 * @property {string} category - "Scientific" | "Technical" | "Administrative" | "Leadership"
 * @property {string} centre - "Pune" | "Hyderabad" | "Thrissur" | "Headquarters"
 * @property {string} [department] - Specific division / laboratory group
 * @property {string} [email] - Official email address
 * @property {string} [photoUrl] - Staff portrait photo
 * @property {number} sortOrder - Seniority / hierarchy index
 */
```

### 2.11 Products & Technologies for Transfer (`products.json` & `technologies.json`)

```javascript
/**
 * @typedef {Object} TechnologyTransfer
 * @property {string} id - Unique ID
 * @property {string} name - Technology / Process name
 * @property {string} category - "Materials" | "Components" | "Recycling Process" | "Sensors"
 * @property {string} centre - "Pune" | "Hyderabad" | "Thrissur"
 * @property {string} trlLevel - Technology Readiness Level (e.g. "TRL-7 / Pilot Tested")
 * @property {string} description - Scientific and commercial description
 * @property {string[]} targetIndustries - Sectors that can commercialise this know-how
 * @property {string} [patentStatus] - Granted / Filed patent registration number
 * @property {string} transferMode - "Non-exclusive License" | "EoI" | "Collaborative Development"
 * @property {string} contactEmail - Licensing inquiry contact
 */
```

### 2.12 Publications & Patents (`publications.json` & `patents.json`)

```javascript
/**
 * @typedef {Object} Publication
 * @property {string} id - Record ID
 * @property {string} title - Research paper title
 * @property {string[]} authors - List of authors
 * @property {string} journal - Journal / Periodical name
 * @property {string} volume - Volume / Issue / Pages
 * @property {number} year - Publication year
 * @property {string} [doi] - Digital Object Identifier link
 * @property {string} centre - Contributing C-MET laboratory
 */

/**
 * @typedef {Object} Patent
 * @property {string} id - Patent reference ID
 * @property {string} title - Invention title
 * @property {string[]} inventors - Names of inventors
 * @property {string} applicationNo - Patent application number
 * @property {string} [grantNo] - Official patent grant number if issued
 * @property {string} country - "India" | "International"
 * @property {string} filingDate - ISO Date
 * @property {string} status - "Granted" | "Published" | "Under Examination"
 */
```

### 2.13 Right to Information (`rti.json`)

```javascript
/**
 * @typedef {Object} RtiOfficer
 * @property {string} role - "Public Information Officer (PIO)" | "First Appellate Authority (FAA)" | "Transparency Officer"
 * @property {string} name - Official's name
 * @property {string} designation - Official designation
 * @property {string} centre - "Pune" | "Hyderabad" | "Thrissur" | "HQ"
 * @property {string} address - Office address
 * @property {string} phone - Direct phone
 * @property {string} email - Official email
 */

/**
 * @typedef {Object} RtiDisclosureItem
 * @property {string} sectionRef - RTI Act clause, e.g. "Section 4(1)(b)(i)"
 * @property {string} title - Subject heading (e.g. "Particulars of Organization, Functions and Duties")
 * @property {string} [content] - Brief textual disclosure
 * @property {string} [documentUrl] - PDF download of disclosure
 */
```

---

## 3. Content Gaps & Handling Protocol

Per rule §5.10: **Never fabricate content.** Any legacy page that has empty content or placeholder nodes on the live site is preserved with a clear marker:

- In mock JSON data: `{ "...": "TODO(content): [Brief note of missing source data]" }`
- In UI display: Render standard govt placeholder alert ("_Content is being updated by the Department._")
- In documentation: Logged in `docs/content-gaps.md`.
