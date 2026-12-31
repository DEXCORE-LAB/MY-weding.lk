import Loader from '../../../components/ui/Loader'
import { useMe } from '../../auth/hooks/useMe'
import RsvpLinkModal from '../../guests/components/RsvpLinkModal'
import type { Household, RsvpLink } from '../../guests/types/guest'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'
import { defaultInvitationText, replyLines } from '../utils/invitationMessage'
import ShareMessage from './ShareMessage'

type ShareInvitationModalProps = {
  household: Household
  onClose: () => void
  // The household was deleted somewhere else. Closes the modal too
  onGone: () => void
}

// The guest list's link window plus the ready message. Used by the Invitations and RSVPs pages.
// Render it only while open
export default function ShareInvitationModal({
  household,
  onClose,
  onGone,
}: ShareInvitationModalProps) {
  // Only for the names in the message; without them it says "our wedding"
  const me = useMe()

  const renderMessage = (link: RsvpLink) => {
    if (me.isPending) return <Loader centered showLabel label={TEXTS.messageLoading} />
    const names = {
      brideName: me.data?.brideName ?? null,
      groomName: me.data?.groomName ?? null,
    }
    return (
      <ShareMessage
        // Another household starts with the default text; a new link or deadline keeps the couple's
        key={household.id}
        defaultText={defaultInvitationText(names)}
        reply={replyLines(link.url, link.deadline)}
        phone={household.contactPhone}
        deadline={link.deadline}
      />
    )
  }

  return (
    <RsvpLinkModal
      household={household}
      onClose={onClose}
      onGone={onGone}
      replaceWarning={TEXTS.replaceWarning}
      renderMessage={renderMessage}
    />
  )
}
