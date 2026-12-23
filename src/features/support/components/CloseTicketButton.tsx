import { useEffect, useState, type RefObject } from 'react'
import { CircleCheck } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'

type CloseTicketButtonProps = {
  // Keep it rendered when closed (it shows nothing), so the focus can move after closing
  closed: boolean
  confirmText: string
  onCloseTicket: () => Promise<unknown>
  // Gets the focus when the button is gone
  nextFocusRef: RefObject<HTMLElement | null>
  variant?: 'primary' | 'outline'
  fullWidth?: boolean
  className?: string
}

export default function CloseTicketButton({
  closed,
  confirmText,
  onCloseTicket,
  nextFocusRef,
  variant = 'outline',
  fullWidth,
  className,
}: CloseTicketButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const [closedHere, setClosedHere] = useState(false)

  useEffect(() => {
    if (closedHere && !confirming) nextFocusRef.current?.focus({ preventScroll: true })
  }, [closedHere, confirming, nextFocusRef])

  return (
    <>
      {!closed && (
        <Button
          variant={variant}
          fullWidth={fullWidth}
          className={className}
          leftIcon={<CircleCheck />}
          onClick={() => setConfirming(true)}
        >
          Close ticket
        </Button>
      )}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Close this ticket?"
        message={confirmText}
        confirmLabel="Close ticket"
        cancelLabel="Keep it open"
        icon={CircleCheck}
        onConfirm={async () => {
          await onCloseTicket()
          setClosedHere(true)
          notify.success('Ticket closed')
        }}
      />
    </>
  )
}
