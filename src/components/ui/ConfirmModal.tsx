import { useEffect, useRef, useState } from 'react'
import { TriangleAlert, type LucideIcon } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import FormAlert from '../form/FormAlert'
import { getErrorMessage } from '../../utils/getErrorMessage'

type ConfirmModalProps = {
  open: boolean
  onClose: () => void
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'danger'
  // Optional header icon for the default variant (danger always shows a warning)
  icon?: LucideIcon
  // If it throws or rejects, the modal stays open and shows the error
  onConfirm: () => unknown
}

export default function ConfirmModal({
  open,
  onClose,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  icon,
  onConfirm,
}: ConfirmModalProps) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [wasOpen, setWasOpen] = useState(open)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const isDanger = variant === 'danger'

  // Clear an old error each time it opens
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setError(null)
  }

  // Disabled buttons lose focus, so put it back after a failed confirm
  useEffect(() => {
    if (error) confirmRef.current?.focus()
  }, [error])

  const handleConfirm = async () => {
    setIsBusy(true)
    setError(null)
    try {
      await onConfirm()
      setIsBusy(false)
      onClose()
    } catch (err) {
      setIsBusy(false)
      setError(err)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={message}
      icon={isDanger ? TriangleAlert : icon}
      variant={variant}
      size="sm"
      dismissible={!isBusy}
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isBusy}
            // Danger: start on the safe choice
            data-autofocus={isDanger || undefined}
          >
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            variant={isDanger ? 'danger' : 'primary'}
            onClick={handleConfirm}
            isLoading={isBusy}
            data-autofocus={!isDanger || undefined}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {error ? <FormAlert>{getErrorMessage(error)}</FormAlert> : null}
    </Modal>
  )
}
