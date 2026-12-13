import type { ReactNode } from 'react'
import { districtLabel } from '../../../constants/districts'
import type { ApplicationDetail } from '../types/vendorApplication'
import SocialLink from './SocialLink'
import ViewProofButton from './ViewProofButton'

type ApplicationDetailsProps = {
  application: ApplicationDetail
  openingId: number | null
  onOpenProof: (applicationId: number) => void
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="font-semibold text-fg">{label}</dt>
      <dd className="text-fg sm:col-span-2">{children}</dd>
    </div>
  )
}

const missing = <span className="text-fg-secondary">Not given</span>

// The vendor's business details plus this application's proof
export default function ApplicationDetails({
  application,
  openingId,
  onOpenProof,
}: ApplicationDetailsProps) {
  const { vendor } = application

  return (
    <dl className="divide-y divide-line-subtle text-body">
      <Row label="Business name">{vendor.businessName}</Row>
      <Row label="Owner">{vendor.ownerName}</Row>
      <Row label="Category">{vendor.category.name}</Row>
      <Row label="District">{districtLabel(vendor.district) ?? vendor.district}</Row>
      <Row label="Phone">{vendor.phone ?? missing}</Row>
      <Row label="Email">
        {vendor.email ? <span className="break-all">{vendor.email}</span> : missing}
      </Row>
      <Row label="About the business">
        {vendor.description ? (
          <span className="break-words whitespace-pre-line">{vendor.description}</span>
        ) : (
          missing
        )}
      </Row>
      <Row label="Social link">
        {application.socialLink ? <SocialLink href={application.socialLink} /> : missing}
      </Row>
      <Row label="Business document">
        {application.hasProof ? (
          <ViewProofButton
            applicationId={application.id}
            openingId={openingId}
            onOpen={onOpenProof}
          />
        ) : (
          <span className="text-fg-secondary">No PDF sent</span>
        )}
      </Row>
    </dl>
  )
}
