import type { ReactNode } from 'react'
import { formatPrice } from '../../../utils/formatPrice'
import type { VendorPackage } from '../types/vendor'
import { formatAttributeValue } from '../utils/formatAttributeValue'

type PackageCardProps = {
  vendorPackage: VendorPackage
  // Optional extras above the name and at the bottom; the public profile uses neither
  badges?: ReactNode
  footer?: ReactNode
}

export default function PackageCard({ vendorPackage, badges, footer }: PackageCardProps) {
  const { name, description, price, advancePercent, attributes } = vendorPackage
  const advance = Math.round((price * advancePercent) / 100)

  return (
    <article className="flex flex-col gap-4 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5">
      {badges && <div className="flex flex-wrap gap-2">{badges}</div>}

      <div className="flex flex-col gap-1">
        <h3 className="text-h4 text-fg">{name}</h3>
        <p className="text-h3 text-fg">{formatPrice(price)}</p>
        <p className="text-small text-fg-secondary">
          Advance {advancePercent}% – {formatPrice(advance)} at booking
        </p>
      </div>

      {description && (
        <p className="text-body whitespace-pre-line text-fg-secondary">{description}</p>
      )}

      {attributes.length > 0 && (
        <dl className="divide-y divide-line-subtle border-t border-line-subtle">
          {attributes.map((attribute) => (
            <div key={attribute.key} className="flex justify-between gap-4 py-2 text-body">
              <dt className="text-fg-secondary">{attribute.label}</dt>
              <dd className="text-right font-medium text-fg">
                {formatAttributeValue(attribute)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {footer}
    </article>
  )
}
