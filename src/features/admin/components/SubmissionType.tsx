import { FileText, Link2 } from 'lucide-react'
import type { ApplicationSummary } from '../types/vendorApplication'

type SubmissionTypeProps = {
  application: Pick<ApplicationSummary, 'hasProof' | 'socialLink'>
}

// What the vendor sent as proof
export default function SubmissionType({ application }: SubmissionTypeProps) {
  const { hasProof, socialLink } = application
  const Icon = hasProof ? FileText : Link2
  const label = hasProof ? (socialLink ? 'PDF + link' : 'PDF') : 'Social link'
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon className="size-4 shrink-0 text-fg-secondary" aria-hidden="true" />
      {label}
    </span>
  )
}
