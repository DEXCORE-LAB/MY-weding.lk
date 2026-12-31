import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link2, Plus } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { HOUSEHOLD_TEXTS } from '../constants/householdTexts'
import { RSVP_LINK_TEXTS as TEXTS } from '../constants/rsvpLinkTexts'
import { useCreateRsvpLink } from '../hooks/useCreateRsvpLink'
import { useRsvpLink } from '../hooks/useRsvpLink'
import { useSetRsvpDeadline } from '../hooks/useSetRsvpDeadline'
import type { Household, RsvpLink } from '../types/guest'
import RsvpDeadlineForm from './RsvpDeadlineForm'
import RsvpLinkCopy from './RsvpLinkCopy'

type RsvpLinkModalProps = {
  household: Household
  onClose: () => void
  // The household was deleted somewhere else. Closes the modal too
  onGone: () => void
  // Only the share window on the Invitations and RSVPs pages passes these two
  replaceWarning?: string
  // Shown between the link and the deadline
  renderMessage?: (link: RsvpLink) => ReactNode
}

// Create, copy or replace a household's link, and set its deadline. Render it only while open
export default function RsvpLinkModal({
  household,
  onClose,
  onGone,
  replaceWarning,
  renderMessage,
}: RsvpLinkModalProps) {
  const link = useRsvpLink(household.id)
  const createLink = useCreateRsvpLink(household.id)
  const setDeadline = useSetRsvpDeadline(household.id)
  const [notice, setNotice] = useState<'created' | 'replaced' | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const copyRef = useRef<HTMLButtonElement>(null)
  const isBusy = createLink.isPending || setDeadline.isPending
  const url = link.data?.url

  // After making a link the pressed button is gone, so move to Copy. Waits for the new url to render
  useEffect(() => {
    if (notice && url) copyRef.current?.focus()
  }, [notice, url])

  const create = async (kind: 'created' | 'replaced') => {
    setNotice(null)
    setCreateError(null)
    try {
      await createLink.mutateAsync()
      setNotice(kind)
    } catch (error) {
      // A 404 here means the household is gone (GET can't tell it apart from "no link yet")
      if (getErrorStatus(error) === 404) {
        onGone()
        notify.error(HOUSEHOLD_TEXTS.gone)
      } else {
        setCreateError(getErrorMessage(error))
      }
    }
  }

  let body
  if (link.isPending) {
    body = <Loader centered showLabel label={TEXTS.loading} />
  } else if (link.isError && link.data === undefined) {
    body = (
      <ErrorState
        title={TEXTS.loadError}
        titleAs="h3"
        error={link.error}
        onRetry={link.refetch}
        isRetrying={link.isFetching}
        className="py-6"
      />
    )
  } else if (link.data === null) {
    body = (
      <div className="flex flex-col items-start gap-3">
        {createError && <FormAlert className="self-stretch">{createError}</FormAlert>}
        <p className="text-body text-fg">{TEXTS.none}</p>
        <Button leftIcon={<Plus />} isLoading={createLink.isPending} onClick={() => create('created')}>
          {TEXTS.create}
        </Button>
      </div>
    )
  } else {
    body = (
      <div className="flex flex-col gap-6">
        <RsvpLinkCopy
          key={link.data.url}
          url={link.data.url}
          notice={notice}
          copyRef={copyRef}
          onReplace={() => create('replaced')}
          isReplacing={createLink.isPending}
          replaceError={createError}
          replaceWarning={replaceWarning}
        />
        {renderMessage && (
          <div className="border-t border-line-subtle pt-5">{renderMessage(link.data)}</div>
        )}
        <div className="border-t border-line-subtle pt-5">
          <RsvpDeadlineForm
            deadline={link.data.deadline}
            setDeadline={setDeadline}
            onGone={onGone}
          />
        </div>
      </div>
    )
  }

  return (
    // The window inherits wrap-anywhere, so a very long household name isn't cut off on a phone.
    // contents: the wrapper itself takes no space on the page
    <div className="contents wrap-anywhere">
      <Modal
        open
        onClose={onClose}
        icon={Link2}
        title={TEXTS.title}
        description={TEXTS.intro(household.name)}
        dismissible={!isBusy}
        footer={
          <Button variant="secondary" onClick={onClose} disabled={isBusy}>
            {TEXTS.done}
          </Button>
        }
      >
        <div className="flex flex-col gap-4 pb-2">
          {household.guestCount === 0 && <FormAlert variant="info">{TEXTS.noGuests}</FormAlert>}
          {body}
        </div>
      </Modal>
    </div>
  )
}
