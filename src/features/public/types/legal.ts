// One section of a legal page; the table of contents is built from these too
export type LegalSection = {
  // Used for the heading id and the #link, e.g. 'cookies'
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
  // Adds the contact email and a link to the contact page after the text
  showContactLinks?: boolean
}

export type LegalDocument = {
  title: string
  // ISO date, e.g. '2026-12-03'
  lastUpdated: string
  sections: LegalSection[]
}
