import { useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { isNoLongerWaiting, useReviewSubmission } from '../hooks/useReviewSubmission'
import RejectPostForm from './RejectPostForm'

export type ReviewOutcome = 'approved' | 'rejected' | 'no-longer-waiting'

type ReviewActionsProps = {
  submissionId: number
  // An older version is public now, so this one is an edit
  isEdit: boolean
  onDone: (outcome: ReviewOutcome) => void
}

// Approve or reject a waiting version. Give it key={submissionId}
export default function ReviewActions({ submissionId, isEdit, onDone }: ReviewActionsProps) {
  const { approve, reject, forgetLists } = useReviewSubmission(submissionId)
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const finish = (outcome: ReviewOutcome) => {
    forgetLists()
    onDone(outcome)
  }

  const handleApprove = async () => {
    try {
      await approve()
    } catch (error) {
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (!isNoLongerWaiting(error)) throw error
      finish('no-longer-waiting')
      return
    }
    finish('approved')
  }

  return (
    <section
      aria-labelledby="review-heading"
      className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="review-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg outline-none"
        >
          Your decision
        </h2>
        <p className="text-body text-fg-secondary">
          {isEdit
            ? 'Approve to replace the public version with the new one. If you reject it, the public version stays.'
            : 'Approve to show this post in the public gallery. If you reject it, only the couple can see it.'}
        </p>
      </div>

      {isRejecting ? (
        <RejectPostForm
          reject={reject}
          onRejected={() => finish('rejected')}
          onNoLongerWaiting={() => finish('no-longer-waiting')}
          onCancel={() => {
            setIsRejecting(false)
            headingRef.current?.focus()
          }}
        />
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button leftIcon={<Check />} onClick={() => setIsApproving(true)}>
            Approve
          </Button>
          <Button variant="danger" leftIcon={<X />} onClick={() => setIsRejecting(true)}>
            Reject
          </Button>
        </div>
      )}

      <ConfirmModal
        open={isApproving}
        onClose={() => setIsApproving(false)}
        title={isEdit ? 'Approve this edit?' : 'Approve this post?'}
        message={
          isEdit
            ? 'The new version becomes public at once and replaces the old one.'
            : 'It becomes public at once, and everyone can see it in the gallery.'
        }
        confirmLabel="Approve"
        icon={Check}
        onConfirm={handleApprove}
      />
    </section>
  )
}
