/**
 * JSDoc Type Definitions for C-MET Portal
 * @file lib/api/types.js
 */

/**
 * @typedef {Object} Announcement
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} publishDate
 * @property {string} [expiryDate]
 * @property {string} [linkUrl]
 * @property {boolean} isNew
 * @property {boolean} isUrgent
 * @property {string} [centre]
 */

/**
 * @typedef {Object} CentreContact
 * @property {string} address
 * @property {string} pin
 * @property {string[]} phones
 * @property {string[]} faxes
 * @property {string} email
 * @property {string} coordinates
 */

/**
 * @typedef {Object} Centre
 * @property {string} id
 * @property {string} name
 * @property {string} shortName
 * @property {string} role
 * @property {string} centreHead
 * @property {string} imageUrl
 * @property {string} overview
 * @property {string[]} coreThrustAreas
 * @property {string[]} majorFacilities
 * @property {CentreContact} contact
 */

/**
 * @typedef {Object} ResearchArea
 * @property {string} id
 * @property {string} title
 * @property {string} shortTitle
 * @property {string} summary
 * @property {string} detailedDescription
 * @property {string[]} associatedCentres
 * @property {string[]} keyCapabilities
 * @property {string} imageUrl
 */

/**
 * @typedef {Object} TenderDocument
 * @property {string} fileName
 * @property {string} fileUrl
 * @property {string} [fileSize]
 * @property {string} [docType]
 */

/**
 * @typedef {Object} Tender
 * @property {string} id
 * @property {string} tenderNo
 * @property {string} title
 * @property {string} description
 * @property {string} centre
 * @property {string} publishDate
 * @property {string} closingDate
 * @property {string} status
 * @property {TenderDocument[]} documents
 * @property {string[]} [corrigenda]
 */

/**
 * @typedef {Object} JobOpening
 * @property {string} id
 * @property {string} advtNo
 * @property {string} postName
 * @property {string} centre
 * @property {number} vacancies
 * @property {string} employmentType
 * @property {string} publishDate
 * @property {string} lastDate
 * @property {string} [interviewVenue]
 * @property {string} detailedAdvtPdf
 * @property {string} [screenedListUrl]
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} DirectorMessage
 * @property {string} name
 * @property {string} designation
 * @property {string} organisation
 * @property {string} photoUrl
 * @property {string} greeting
 * @property {string[]} bodyParagraphs
 * @property {string} signoff
 * @property {string} date
 */

/**
 * @typedef {Object} FooterData
 * @property {Array<{title: string, href: string, external?: boolean}>} explore
 * @property {Array<{title: string, href: string, external?: boolean}>} policies
 * @property {Array<{title: string, href: string, external?: boolean}>} usefulLinks
 * @property {{org: string, address: string, phone: string, fax: string, email: string, workingHours: string}} contact
 * @property {{webInformationManager: string, lastUpdated: string, visitorsCount: string, hostedBy: string, gigwCompliant: boolean}} compliance
 */

export {};
