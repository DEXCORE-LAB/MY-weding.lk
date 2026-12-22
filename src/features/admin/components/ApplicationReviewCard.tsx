import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import { useReviewApplication, type ReviewProblem } from '../hooks/useReviewApplication'
import type { ApplicationDetail } from '../types/vendorApplication'
import ApproveApplicationButton from './ApproveApplicationButton'
import RejectApplicationForm from './RejectApplicationForm'
import ReviewResult from './ReviewResult'

type Notice = {
  variant: 'success' | 'info' | 'error'
  text: string
}

const PROBLEM_TEXT: Record<Exclude<ReviewProblem, 'not-found'>, Notice> = {
  'already-reviewed': {
    variant: 'info',
    text: 'Another admin already reviewed this application. The result is shown below.',
  },
  'status-conflict': {
    variant: 'error',
    text: "This vendor's account isn't waiting for a review, so nothing was changed. Ask a developer to check the account.",
  },
}

type ApplicationReviewCardProps = {
  application: ApplicationDetail
  titleAs?: 'h2' | 'h3'
  className?: string
}

// Approve / reject, or the result once reviewed. Used by the detail page and the side panel.
// Give it key={application.id}, so a notice or open form never moves to another application
export default function ApplicationReviewCard({
  application,
  titleAs: Title = 'h2',
  className,
}: ApplicationReviewCardProps) {
  const { approve, reject, reload } = useReviewApplication(application.id)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [rejectOpen, setRejectOpen] = useState(false)
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // After a decision the buttons are gone, so keep focus in this card
  const focusHeading = () => headingRef.current?.focus()
  useEffect(() => {
    if (notice) headingRef.current?.focus()
  }, [notice])

  const handleProblem = async (problem: ReviewProblem) => {
    setRejectOpen(false)
    // Show what really happened; a 404 turns the parent into "not found"
    await reload()
    if (problem !== 'not-found') setNotice(PROBLEM_TEXT[problem])
  }

  return (
    <section aria-labelledby={headingId} className={className}>
      <Title
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="mb-4 text-h3 text-fg outline-none"
      >
        Review
      </Title>
      <div className="flex flex-col gap-4">
        {notice && <FormAlert variant={notice.variant}>{notice.text}</FormAlert>}
        {application.status !== 'PENDING' ? (
          <ReviewResult application={application} />
        ) : rejectOpen ? (
          <RejectApplicationForm
            reject={reject}
            onRejected={() =>
              setNotice({
                variant: 'success',
                text: "Application rejected. We'll email the vendor your reasons and note.",
              })
            }
            onProblem={handleProblem}
            onCancel={() => {
              setRejectOpen(false)
              focusHeading()
            }}
          />
        ) : (
          <>
            <p className="text-body text-fg-secondary">
              Check the details and proof, then approve or reject.
            </p>
            <div className="flex flex-col gap-2">
              <ApproveApplicationButton
                businessName={application.vendor.businessName}
                hasProof={application.hasProof}
                approve={approve}
                onApproved={() =>
                  setNotice({
                    variant: 'success',
                    text: "Application approved. We'll email the vendor.",
                  })
                }
                onProblem={handleProblem}
              />
              <Button
                variant="danger"
                leftIcon={<X />}
                fullWidth
                onClick={() => {
                  setNotice(null)
                  setRejectOpen(true)
                }}
              >
                Reject
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
