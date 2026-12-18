import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router'
import Button from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import { formatPrice } from '../../../utils/formatPrice'
import type { PackageListing } from '../types/package'
import { buildCompareRows } from '../utils/buildCompareRows'

type CompareTableProps = {
  listings: PackageListing[]
  onRemove: (id: number) => void
  vendorLink: (vendorId: number) => string
  // Undefined when categories didn't load: the row is left out
  categoryName: (code: string) => string | undefined
}

const linkClasses =
  'font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// Sticky so the field names stay visible while the table scrolls sideways
const rowHeadClasses =
  'sticky left-0 z-10 w-36 min-w-36 bg-surface p-3 text-left align-top text-small font-semibold text-fg-secondary'
const cellClasses = 'min-w-48 p-3 align-top text-body text-fg'

function NotApplicable() {
  return (
    <>
      <span aria-hidden="true" className="text-fg-tertiary">
        –
      </span>
      <span className="sr-only">Not applicable</span>
    </>
  )
}

export default function CompareTable({
  listings,
  onRemove,
  vendorLink,
  categoryName,
}: CompareTableProps) {
  const attributeRows = buildCompareRows(listings)
  const showCategory = listings.every((l) => categoryName(l.categoryCode) !== undefined)

  const row = (label: string, render: (listing: PackageListing) => ReactNode) => (
    <tr key={label}>
      <th scope="row" className={rowHeadClasses}>
        {label}
      </th>
      {listings.map((listing) => (
        <td key={listing.id} className={cellClasses}>
          {render(listing)}
        </td>
      ))}
    </tr>
  )

  return (
    // Focusable so keyboard users can scroll it on small screens
    <div
      role="region"
      aria-label="Package comparison"
      tabIndex={0}
      className="overflow-x-auto rounded-card-sm border border-line-subtle bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <table className="w-full border-collapse">
        <caption className="sr-only">Packages side by side</caption>
        <thead>
          <tr className="border-b border-line-subtle">
            <td className={rowHeadClasses} />
            {listings.map((listing) => (
              <th key={listing.id} scope="col" className={cn(cellClasses, 'text-left')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    {listing.privatePackage && (
                      <span className="self-start rounded-pill bg-soft px-2 text-label uppercase text-fg">
                        Made for you
                      </span>
                    )}
                    <span className="text-h4 text-fg">{listing.name}</span>
                  </div>
                  <Button
                    variant="secondary"
                    iconOnly
                    aria-label={`Remove ${listing.name}`}
                    onClick={() => onRemove(listing.id)}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-subtle">
          {row('Vendor', (l) => (
            <Link to={vendorLink(l.vendorId)} className={linkClasses}>
              {l.vendorBusinessName}
            </Link>
          ))}
          {showCategory && row('Category', (l) => categoryName(l.categoryCode))}
          {row('Price', (l) => <span className="font-semibold">{formatPrice(l.price)}</span>)}
          {row('Advance', (l) => (
            <>
              {l.advancePercent}% – {formatPrice(Math.round((l.price * l.advancePercent) / 100))}
            </>
          ))}
          {row('Description', (l) =>
            l.description ? (
              <span className="whitespace-pre-line text-fg-secondary">{l.description}</span>
            ) : (
              <NotApplicable />
            ),
          )}
          {attributeRows.map((attributeRow) => (
            <tr key={attributeRow.key}>
              <th scope="row" className={rowHeadClasses}>
                {attributeRow.label}
              </th>
              {attributeRow.cells.map((cell, i) => (
                <td key={listings[i].id} className={cellClasses}>
                  {cell ?? <NotApplicable />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
