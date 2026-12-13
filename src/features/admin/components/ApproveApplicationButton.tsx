import { useState } from 'react'
import { Check } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { getReviewProblem, type ReviewProblem } from '../hooks/useReviewApplication'

type ApproveApplicationButtonProps = {
  businessName: string
  hasProof: boolean
  disabled?: boolean
  approve: () => Promise<unknown>
  onApproved: () => void
  // 409s and 404: the dialog closes and the page explains
  onProblem: (problem: ReviewProblem) => void
}

export default function ApproveApplicationButton({
  businessName,
  hasProof,
  disabled = false,
  approve,
  onApproved,
  onProblem,
}: ApproveApplicationButtonProps) {
  const [open, setOpen] = useState(false)

  const handleConfirm = async () => {
    try {
      await approve()
    } catch (error) {
      const problem = getReviewProblem(error)
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (!problem) throw error
      onProblem(problem)
      return
    }
    onApproved()
  }

  return (
    <>
      <Button
        variant="primary"
        leftIcon={<Check />}
        fullWidth
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Approve
      </Button>
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        title="Approve this application?"
        message={`${businessName} will be able to log in and will be listed for couples. ${
          hasProof ? 'Their PDF counts as checked, so they get the Verified badge. ' : ''
        }We'll email the vendor.`}
        confirmLabel="Approve"
        icon={Check}
        onConfirm={handleConfirm}
      />
    </>
  )
}
