import { ExternalLink, Globe, Mail, Phone } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { cn } from '../../../utils/cn'
import type { VendorDetail } from '../types/vendor'
import { safeExternalUrl } from '../utils/safeExternalUrl'

type VendorContactListProps = {
  vendor: VendorDetail
}

const textLinkClasses = cn(
  'inline-flex max-w-full items-center gap-2 text-body text-fg underline-offset-4 hover:underline',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
)

const iconClasses = 'size-4 shrink-0 text-fg-secondary'

// Shows only the contact details the vendor has filled in
export default function VendorContactList({ vendor }: VendorContactListProps) {
  const { phone, email } = vendor
  // "077 123 4567" -> "0771234567" for the tel: link
  const phoneDigits = phone?.replace(/[^\d+]/g, '')

  // Links that are missing or not http(s) are left out
  const externalLinks = [
    { label: 'Website', url: vendor.websiteUrl, icon: <Globe /> },
    { label: 'Facebook', url: vendor.facebookUrl, icon: <ExternalLink /> },
    { label: 'Instagram', url: vendor.instagramUrl, icon: <ExternalLink /> },
  ].flatMap(({ label, url, icon }) => {
    const href = safeExternalUrl(url)
    return href ? [{ label, href, icon }] : []
  })

  if (!phone && !email && externalLinks.length === 0) {
    return <p className="text-body text-fg-secondary">No contact details yet.</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {(phone || email) && (
        <ul className="flex flex-col gap-2">
          {phone && (
            <li>
              {phoneDigits ? (
                <a href={`tel:${phoneDigits}`} className={textLinkClasses}>
                  <Phone className={iconClasses} aria-hidden="true" />
                  {phone}
                </a>
              ) : (
                <span className="text-body text-fg">{phone}</span>
              )}
            </li>
          )}
          {email && (
            <li>
              <a href={`mailto:${email}`} className={textLinkClasses}>
                <Mail className={iconClasses} aria-hidden="true" />
                {/* Long emails wrap instead of overflowing at 375px */}
                <span className="min-w-0 break-all">{email}</span>
              </a>
            </li>
          )}
        </ul>
      )}

      {externalLinks.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {externalLinks.map((link) => (
            <li key={link.label}>
              <ButtonLink href={link.href} variant="outline" leftIcon={link.icon}>
                {link.label}
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
