import LegalPage from '../components/LegalPage'
import type { LegalDocument } from '../types/legal'

// TEMPORARY stub to test the layout and #links, replaced by content/privacyPolicy.ts in step 2
const stub: LegalDocument = {
  title: 'Privacy Policy',
  lastUpdated: '2026-12-03',
  sections: [
    {
      id: 'what-we-collect',
      title: 'What we collect',
      paragraphs: [
        'Temporary text. This section only exists to test the layout.',
        'A second paragraph so the section is long enough to scroll past. Each section on the real page will have a short intro and sometimes a list.',
      ],
      bullets: ['First example bullet', 'Second example bullet', 'Third example bullet'],
    },
    {
      id: 'cookies',
      title: 'Cookies and browser storage',
      paragraphs: [
        'Temporary text for the cookies section. Open /privacy#cookies directly to check you land here.',
        'More filler so the page is tall enough. Clicking this section in the table of contents should scroll here and move focus to the heading.',
        'One more paragraph of temporary text to make the page longer on large screens.',
      ],
    },
    {
      id: 'contact',
      title: 'Contact us',
      paragraphs: ['Temporary text for the contact section.'],
      showContactLinks: true,
    },
  ],
}

// SMW-69
export default function PrivacyPolicyPage() {
  return <LegalPage content={stub} />
}
