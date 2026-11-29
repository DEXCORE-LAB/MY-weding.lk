import { ExternalLink, Mail } from 'lucide-react'
import { SITE_CONTACT_EMAIL, SOCIAL_LINKS } from '../../../constants/site'
import { cn } from '../../../utils/cn'

const linkClasses = cn(
  'inline-flex items-center gap-2 text-body font-semibold text-fg-secondary underline-offset-4 transition hover:text-fg hover:underline',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
  '[&_svg]:size-4 [&_svg]:shrink-0',
)

// Values come from constants/site.ts, so they update when the real details are added
export default function ContactDetails() {
  return (
    <section
      aria-labelledby="contact-details-title"
      className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-6"
    >
      <h2 id="contact-details-title" className="text-h3 text-fg">
        Other ways to reach us
      </h2>

      <div className="flex flex-col gap-2">
        <h3 className="text-label uppercase text-fg">Email</h3>
        <a href={`mailto:${SITE_CONTACT_EMAIL}`} className={cn(linkClasses, 'self-start break-all')}>
          <Mail aria-hidden="true" />
          {SITE_CONTACT_EMAIL}
        </a>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-label uppercase text-fg">Follow us</h3>
        <ul className="flex flex-col gap-2">
          {SOCIAL_LINKS.map((social) => (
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
      </div>
    </section>
  )
}
