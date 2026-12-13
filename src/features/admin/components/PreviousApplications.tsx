import type { PreviousApplication } from '../types/vendorApplication'
import { formatDateTime } from '../utils/formatDateTime'
import ApplicationStatusBadge from './ApplicationStatusBadge'
import ReviewResult from './ReviewResult'
import SocialLink from './SocialLink'
import ViewProofButton from './ViewProofButton'

type PreviousApplicationsProps = {
  applications: PreviousApplication[]
  openingId: number | null
  onOpenProof: (applicationId: number) => void
}

// The vendor's earlier applications, newest first
export default function PreviousApplications({
  applications,
  openingId,
  onOpenProof,
}: PreviousApplicationsProps) {
  if (applications.length === 0) {
    return <p className="text-body text-fg-secondary">This is the vendor&apos;s first application.</p>
  }

  return (
    <>
      <p className="text-body text-fg-secondary">
        Each one keeps its own link, PDF and review result. The business details above are the
        vendor&apos;s current ones.
      </p>
      <ol className="mt-4 flex flex-col gap-4">
        {applications.map((application) => (
          <li
            key={application.id}
            className="flex flex-col gap-3 rounded-card-sm border border-line-subtle p-4"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="text-h4 text-fg">
                Submitted{' '}
                <time dateTime={application.submittedAt}>
                  {formatDateTime(application.submittedAt)}
                </time>
              </h3>
              <ApplicationStatusBadge status={application.status} />
            </div>
            <ReviewResult application={application} />
            <div className="flex flex-col gap-2 text-body">
              {application.socialLink && (
                <p className="text-fg">
                  <span className="font-semibold">Social link: </span>
                  <SocialLink href={application.socialLink} />
                </p>
              )}
              {application.hasProof ? (
                <div>
                  <ViewProofButton
                    applicationId={application.id}
                    openingId={openingId}
                    onOpen={onOpenProof}
                  />
                </div>
              ) : (
                <p className="text-fg-secondary">No PDF sent</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
