import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import type { VendorMe } from '../types/vendorMe'
import VerifiedBadge from './VerifiedBadge'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-small text-fg-secondary">{label}</dt>
      <dd className="text-body font-medium break-words text-fg">{children}</dd>
    </div>
  )
}

// Read-only: these were checked when the vendor was approved (SMW-121)
export default function BusinessDetailsCard({ me }: { me: VendorMe }) {
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-h3 text-fg">
          Business details
        </h2>
        <p className="text-body text-fg-secondary">
          To change these,{' '}
          <Link to={ROUTES.CONTACT} className="font-medium text-fg underline underline-offset-2">
            contact us
          </Link>
          .
        </p>
      </div>

      <dl className="grid gap-6 lg:grid-cols-2">
        <Field label="Business name">{me.businessName}</Field>
        <Field label="Category">{me.category.name}</Field>
        <Field label="Login email">
          <span className="break-all">{me.email ?? 'Not added'}</span>
        </Field>
        <Field label="Verified badge">
          {me.verifiedDocument ? (
            <VerifiedBadge vendor={me} />
          ) : (
            <span className="font-normal text-fg-secondary">
              Not shown yet. It appears once your business document is approved.
            </span>
          )}
        </Field>
      </dl>
    </section>
  )
}
