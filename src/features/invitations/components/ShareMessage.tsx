import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Copy, MessageCircle, RotateCcw } from 'lucide-react'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { INVITATION_TEXTS as TEXTS } from '../constants/invitationTexts'
import {
  invitationMessage,
  invitationTextProblem,
  isDeadlinePassed,
  MAX_INVITATION_TEXT,
} from '../utils/invitationMessage'
import { toWhatsAppNumber, whatsAppLink } from '../utils/whatsAppLink'

type ShareMessageProps = {
  defaultText: string
  // The link and reply date: shown and always added, never editable
  reply: string
  phone: string | null
  deadline: string | null
}

// The invitation text, to change, copy or open in WhatsApp (SMW-153). Nothing is saved.
// Key it on the household, so the text of one never shows up for another
export default function ShareMessage({ defaultText, reply, phone, deadline }: ShareMessageProps) {
  const headingId = useId()
  const countId = useId()
  const textRef = useRef<HTMLTextAreaElement>(null)
  const fullMessageRef = useRef<HTMLTextAreaElement>(null)
  // null = not changed
  const [edited, setEdited] = useState<string | null>(null)
  // count goes up on every copy, so the same result is announced again
  const [copy, setCopy] = useState<{ ok: boolean; message: string; count: number } | null>(null)

  const text = edited ?? defaultText
  const problem = invitationTextProblem(text)
  const message = invitationMessage(text, reply)
  const number = toWhatsAppNumber(phone)
  // Old news once the text, link or deadline changes
  const result = copy?.message === message ? copy : null

  let error: string | undefined
  if (problem === 'empty') error = TEXTS.messageEmpty
  if (problem === 'too-long') error = TEXTS.messageTooLong(MAX_INVITATION_TEXT)

  const focusText = () => textRef.current?.focus()

  const resetText = () => {
    setEdited(null)
    // The button is disabled now and would lose the focus
    focusText()
  }

  const copyMessage = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(message)
    } catch {
      ok = false
    }
    // Rendered right away, so the full message is there to select
    flushSync(() => setCopy((old) => ({ ok, message, count: (old?.count ?? 0) + 1 })))
    if (!ok) {
      // No clipboard access: select it for Ctrl+C
      fullMessageRef.current?.focus()
      fullMessageRef.current?.select()
    }
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={headingId} className="text-h4 text-fg">
          {TEXTS.messageHeading}
        </h3>
        <Button
          variant="secondary"
          leftIcon={<RotateCcw />}
          disabled={text === defaultText}
          onClick={resetText}
        >
          {TEXTS.resetText}
        </Button>
      </div>

      {deadline && isDeadlinePassed(deadline) && (
        <FormAlert variant="info">{TEXTS.deadlinePassed(deadline)}</FormAlert>
      )}

      <div className="flex flex-col gap-1.5">
        <FormField label={TEXTS.messageLabel} hint={TEXTS.messageHint} error={error}>
          <Textarea
            ref={textRef}
            rows={5}
            value={text}
            aria-describedby={countId}
            onChange={(event) => setEdited(event.target.value)}
          />
        </FormField>
        <CharacterCount
          id={countId}
          count={text.trim().length}
          max={MAX_INVITATION_TEXT}
          subject={TEXTS.messageSubject}
        />
      </div>

      <div className="flex flex-col gap-1 rounded-card-sm bg-subtle px-3 py-2">
        <p className="text-small text-fg-secondary">{TEXTS.addedForYou}</p>
        {/* A long link wraps anywhere */}
        <p className="text-body whitespace-pre-line wrap-anywhere text-fg">{reply}</p>
      </div>

      {result && (
        <FormAlert key={result.count} variant={result.ok ? 'success' : 'error'}>
          {result.ok ? TEXTS.messageCopied : TEXTS.messageCopyFailed}
        </FormAlert>
      )}
      {result && !result.ok && (
        <FormField label={TEXTS.fullMessage}>
          <Textarea ref={fullMessageRef} readOnly rows={5} value={message} />
        </FormField>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        {problem ? (
          // Same look, but it leads back to the text instead of WhatsApp
          <Button leftIcon={<MessageCircle />} onClick={focusText}>
            {TEXTS.openWhatsApp}
          </Button>
        ) : (
          <ButtonLink href={whatsAppLink(phone, message)} leftIcon={<MessageCircle />}>
            {TEXTS.openWhatsApp}
          </ButtonLink>
        )}
        <Button variant="outline" leftIcon={<Copy />} onClick={problem ? focusText : copyMessage}>
          {TEXTS.copyMessage}
        </Button>
      </div>
      <p className="text-small text-fg-secondary">
        {number ? TEXTS.whatsAppNumber(number) : TEXTS.whatsAppNoNumber}
      </p>
    </section>
  )
}
