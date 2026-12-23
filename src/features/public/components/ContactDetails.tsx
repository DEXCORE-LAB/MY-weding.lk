import type { ReactNode } from 'react'
import { ExternalLink, Mail, Phone } from 'lucide-react'
import {
  SITE_ADDRESS,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_OPENING_HOURS,
  SOCIAL_LINKS,
} from '../../../constants/site'
import { cn } from '../../../utils/cn'

const linkClasses = cn(
  'inline-flex items-center gap-2 text-body font-semibold text-fg-brand underline-offset-4 transition hover:text-fg hover:underline',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
  '[&_svg]:size-4 [&_svg]:shrink-0',
)

const socialLinks = SOCIAL_LINKS.filter((social) => social.href)

const hasDetails =
  [SITE_CONTACT_EMAIL, SITE_CONTACT_PHONE, SITE_ADDRESS, SITE_OPENING_HOURS].some(Boolean) ||
  socialLinks.length > 0

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <h3 className="text-label uppercase text-fg">{title}</h3>
      {children}
    </div>
  )
}

// Values come from constants/site.ts; an empty value hides its row
export default function ContactDetails() {
  return (
    <section
      aria-labelledby="contact-details-title"
      className="flex max-w-2xl flex-col gap-6 rounded-card border border-line-subtle bg-surface p-6 sm:p-8"
    >
      <h2 id="contact-details-title" className="text-h3 text-fg">
        Contact details
      </h2>

      {!hasDetails && (
        <p className="text-body text-fg-secondary">Our contact details will be added soon.</p>
      )}

      {SITE_CONTACT_EMAIL && (
        <Detail title="Email">
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className={cn(linkClasses, 'break-all')}>
            <Mail aria-hidden="true" />
            {SITE_CONTACT_EMAIL}
          </a>
        </Detail>
      )}

      {SITE_CONTACT_PHONE && (
        <Detail title="Phone">
          {/* "+94 77 123 4567" -> "+94771234567" for the tel: link */}
          <a href={`tel:${SITE_CONTACT_PHONE.replace(/[^\d+]/g, '')}`} className={linkClasses}>
            <Phone aria-hidden="true" />
            {SITE_CONTACT_PHONE}
          </a>
        </Detail>
      )}

      {SITE_ADDRESS && (
        <Detail title="Address">
          <p className="text-body text-fg">{SITE_ADDRESS}</p>
        </Detail>
      )}

      {SITE_OPENING_HOURS && (
        <Detail title="Opening hours">
          <p className="text-body text-fg">{SITE_OPENING_HOURS}</p>
        </Detail>
      )}

      {socialLinks.length > 0 && (
        <Detail title="Follow us">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Start My Wedding on ${social.label} (opens in a new tab)`}
                  className={linkClasses}
                >
                  {social.label}
                  <ExternalLink aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Detail>
      )}
    </section>
  )
}
