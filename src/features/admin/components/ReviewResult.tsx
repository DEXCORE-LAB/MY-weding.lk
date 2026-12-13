import { rejectionReasonLabel } from '../constants/vendorApplications'
import type { PreviousApplication } from '../types/vendorApplication'
import { formatDateTime } from '../utils/formatDateTime'

type ReviewResultProps = {
  application: Pick<
    PreviousApplication,
    'status' | 'reviewedAt' | 'rejectionReasons' | 'rejectionNote'
  >
}

// Read-only outcome of a review: when, and for a rejection the reasons and note
export default function ReviewResult({ application }: ReviewResultProps) {
  const { status, reviewedAt, rejectionReasons, rejectionNote } = application
  if (status === 'PENDING') return null

  return (
    <div className="flex flex-col gap-3 text-body">
      {reviewedAt && (
        <p className="text-fg-secondary">
          {status === 'APPROVED' ? 'Approved' : 'Rejected'} on{' '}
          <time dateTime={reviewedAt}>{formatDateTime(reviewedAt)}</time>
        </p>
      )}
      {status === 'REJECTED' && (
        <>
          <div>
            <p className="font-semibold text-fg">Reasons</p>
            {rejectionReasons.length > 0 ? (
              <ul className="mt-1 list-disc pl-5 text-fg">
                {rejectionReasons.map((reason) => (
                  <li key={reason}>{rejectionReasonLabel(reason)}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-fg-secondary">No reasons saved.</p>
            )}
          </div>
          <div>
            <p className="font-semibold text-fg">Note to the vendor</p>
            {rejectionNote ? (
              <p className="mt-1 break-words whitespace-pre-line text-fg">{rejectionNote}</p>
            ) : (
              <p className="mt-1 text-fg-secondary">No note.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
