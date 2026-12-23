import { Link } from 'react-router'
import { ExternalLink, Mail } from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import { SITE_CONTACT_EMAIL, SOCIAL_LINKS } from '../../constants/site'
import { cn } from '../../utils/cn'
import PageContainer from './PageContainer'

const LINK_GROUPS = [
  {
    title: 'Explore',
    links: [
      { to: ROUTES.VENDORS, label: 'Vendors' },
      { to: ROUTES.GALLERY, label: 'Gallery' },
      { to: ROUTES.FORUM, label: 'Forum' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: ROUTES.ABOUT, label: 'About us' },
      { to: ROUTES.CONTACT, label: 'Contact' },
      { to: ROUTES.REGISTER_VENDOR, label: 'Vendor sign up' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: ROUTES.PRIVACY, label: 'Privacy Policy' },
      { to: ROUTES.TERMS, label: 'Terms' },
    ],
  },
]

// Purple footer in light mode, dark in dark mode: light text and a white focus ring in both
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-brand'

const linkClasses = cn(
  'inline-flex items-center gap-1.5 text-body text-on-brand-soft underline-offset-4 transition hover:text-on-brand hover:underline',
  focusRing,
  '[&_svg]:size-3.5 [&_svg]:shrink-0',
)

// Empty values in constants/site.ts are hidden
const socialLinks = SOCIAL_LINKS.filter((social) => social.href)

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-primary dark:border-t dark:border-line-subtle dark:bg-surface">
      <PageContainer className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-4 sm:col-span-2">
          <Link
            to={ROUTES.HOME}
            className={cn(
              'self-start font-script text-h1 font-normal leading-none text-on-brand',
              focusRing,
            )}
          >
            Start My Wedding
          </Link>
          <p className="max-w-sm text-body text-on-brand-soft">
            Plan your Sri Lankan wedding in one place. Find trusted vendors, keep track of tasks
            and budget, and share the day with your guests.
          </p>
          {SITE_CONTACT_EMAIL && (
            <a href={`mailto:${SITE_CONTACT_EMAIL}`} className={cn(linkClasses, 'self-start')}>
              <Mail aria-hidden="true" />
              {SITE_CONTACT_EMAIL}
            </a>
          )}
          {socialLinks.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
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
          )}
        </div>

        <nav aria-label="Footer" className="grid gap-8 sm:col-span-2 sm:grid-cols-3 lg:col-span-3">
          {LINK_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h2 className="text-label uppercase text-on-brand">{group.title}</h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClasses}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </PageContainer>

      <div className="border-t border-on-brand/20 dark:border-line-subtle">
        <PageContainer className="py-4">
          <p className="text-small text-on-brand-soft">
            © {year} Start My Wedding. All rights reserved.
          </p>
        </PageContainer>
      </div>
    </footer>
  )
}
