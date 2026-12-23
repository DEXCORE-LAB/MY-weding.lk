import { Link } from 'react-router'
import { TriangleAlert } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import { ROUTES } from '../../../constants/routes'
import { SITE_CONTACT_EMAIL } from '../../../constants/site'
import { cn } from '../../../utils/cn'
import { useFocusHashTarget } from '../hooks/useFocusHashTarget'
import type { LegalDocument } from '../types/legal'
import LegalTableOfContents from './LegalTableOfContents'

type LegalPageProps = {
  content: LegalDocument
}

// UTC so '2026-12-03' never shows as the 2nd in time zones behind UTC
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

const textLinkClasses =
  'font-semibold text-fg-brand underline underline-offset-4 transition hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// Shared layout for the Privacy Policy and Terms pages
export default function LegalPage({ content }: LegalPageProps) {
  useFocusHashTarget()
  const { title, lastUpdated, sections } = content

  return (
    <PageContainer className="py-10">
      <title>{`${title} – Start My Wedding`}</title>

      <header className="flex max-w-prose flex-col gap-2">
        <h1 className="text-h2 text-fg sm:text-h1">{title}</h1>
        <p className="text-body text-fg-secondary">
          Last updated <time dateTime={lastUpdated}>{dateFormat.format(new Date(lastUpdated))}</time>
        </p>
      </header>

      <div className="mt-6 flex max-w-prose items-start gap-3 rounded-card-sm border border-warning bg-warning-bg px-4 py-3 text-body">
        {/* Icon box is one line tall, so it lines up with the first line */}
        <span className="flex h-lh shrink-0 items-center">
          <TriangleAlert className="size-4.5 text-warning" aria-hidden="true" />
        </span>
        <p className="text-fg">
          <strong className="font-semibold">Sample text for the student project.</strong> Not
          legal advice; it will be reviewed before launch.
        </p>
      </div>

      {/* TOC above the text on mobile, sticky side column from lg */}
      <div className="mt-8 grid gap-8 lg:grid-cols-4">
        <LegalTableOfContents
          sections={sections}
          className="lg:sticky lg:top-24 lg:self-start"
        />

        <div className="flex max-w-prose flex-col gap-10 lg:col-span-3">
          {sections.map((section) => (
            <section key={section.id} className="flex flex-col gap-3">
              {/* tabIndex -1 lets the hash link move focus here; scroll-mt clears the sticky navbar */}
              <h2 id={section.id} tabIndex={-1} className="scroll-mt-24 text-h3 text-fg outline-none">
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-body-lg text-fg">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="flex list-disc flex-col gap-1.5 pl-6 text-body-lg text-fg marker:text-fg-secondary">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              {section.showContactLinks && (
                <p className="text-body-lg text-fg">
                  {SITE_CONTACT_EMAIL ? (
                    <>
                      Email us at{' '}
                      <a
                        href={`mailto:${SITE_CONTACT_EMAIL}`}
                        className={cn(textLinkClasses, 'break-all')}
                      >
                        {SITE_CONTACT_EMAIL}
                      </a>{' '}
                      or see our{' '}
                    </>
                  ) : (
                    'See our '
                  )}
                  <Link to={ROUTES.CONTACT} className={textLinkClasses}>
                    contact page
                  </Link>
                  .
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </PageContainer>
  )
}
