import { useId, useRef, useState } from 'react'
import { Copy, MessageCircle } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'
import { isDeadlinePassed } from '../utils/invitationMessage'
import { toWhatsAppNumber, whatsAppLink } from '../utils/whatsAppLink'

type ShareMessageProps = {
  message: string
  phone: string | null
  deadline: string | null
}

// The ready message, to copy or open in WhatsApp. Key it on the message, so a new one starts clean
export default function ShareMessage({ message, phone, deadline }: ShareMessageProps) {
  const headingId = useId()
  const messageRef = useRef<HTMLTextAreaElement>(null)
  // Bumped on every copy, so the same result is announced again
  const [copy, setCopy] = useState<{ ok: boolean; count: number } | null>(null)
  const number = toWhatsAppNumber(phone)

  const copyMessage = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(message)
    } catch {
      // No clipboard access: select it for Ctrl+C
      ok = false
      messageRef.current?.focus()
      messageRef.current?.select()
    }
    setCopy((old) => ({ ok, count: (old?.count ?? 0) + 1 }))
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="text-h4 text-fg">
        {TEXTS.messageHeading}
      </h3>

      {deadline && isDeadlinePassed(deadline) && (
        <FormAlert variant="info">{TEXTS.deadlinePassed(deadline)}</FormAlert>
      )}

      <FormField
        label={TEXTS.messageLabel}
        hint={number ? TEXTS.whatsAppNumber(number) : TEXTS.whatsAppNoNumber}
      >
        <Textarea ref={messageRef} readOnly rows={5} value={message} />
      </FormField>

      {copy && (
        <FormAlert key={copy.count} variant={copy.ok ? 'success' : 'error'}>
          {copy.ok ? TEXTS.messageCopied : TEXTS.messageCopyFailed}
        </FormAlert>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <ButtonLink href={whatsAppLink(phone, message)} leftIcon={<MessageCircle />}>
          {TEXTS.openWhatsApp}
        </ButtonLink>
        <Button variant="outline" leftIcon={<Copy />} onClick={copyMessage}>
          {TEXTS.copyMessage}
        </Button>
      </div>
    </section>
  )
}
