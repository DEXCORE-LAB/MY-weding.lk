import { useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { Copy, RefreshCw, TriangleAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import { RSVP_LINK_TEXTS as TEXTS } from '../constants/rsvpLinkTexts'

type RsvpLinkCopyProps = {
  url: string
  // Set by the modal after it made this link
  notice: 'created' | 'replaced' | null
  copyRef: Ref<HTMLButtonElement>
  onReplace: () => void
  isReplacing: boolean
  replaceError: string | null
  replaceWarning?: string
}

// Keyed on the url by the modal, so a new link starts with a clean state
export default function RsvpLinkCopy({
  url,
  notice,
  copyRef,
  onReplace,
  isReplacing,
  replaceError,
  replaceWarning = TEXTS.replaceWarning,
}: RsvpLinkCopyProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<HTMLButtonElement>(null)
  const warningRef = useRef<HTMLParagraphElement>(null)
  // Bumped on every copy, so the same message is announced again
  const [copy, setCopy] = useState<{ ok: boolean; count: number } | null>(null)
  const [confirming, setConfirming] = useState(false)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopy((old) => ({ ok: true, count: (old?.count ?? 0) + 1 }))
    } catch {
      // No clipboard access (old browser, not https, or blocked): select it for Ctrl+C
      inputRef.current?.focus()
      inputRef.current?.select()
      setCopy((old) => ({ ok: false, count: (old?.count ?? 0) + 1 }))
    }
  }

  const startReplace = () => {
    flushSync(() => setConfirming(true))
    warningRef.current?.focus()
  }

  const cancelReplace = () => {
    flushSync(() => setConfirming(false))
    replaceRef.current?.focus()
  }

  return (
    <div className="flex flex-col gap-4">
      {notice && (
        <FormAlert variant="success">
          {notice === 'created' ? TEXTS.created : TEXTS.replaced}
        </FormAlert>
      )}

      <FormField label={TEXTS.linkLabel}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            ref={inputRef}
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="min-w-0 flex-1"
          />
          <Button ref={copyRef} leftIcon={<Copy />} onClick={copyLink}>
            {TEXTS.copy}
          </Button>
        </div>
      </FormField>

      {copy && (
        <FormAlert key={copy.count} variant={copy.ok ? 'success' : 'error'}>
          {copy.ok ? TEXTS.copied : TEXTS.copyFailed}
        </FormAlert>
      )}

      {replaceError && <FormAlert>{replaceError}</FormAlert>}

      {confirming ? (
        <div className="flex flex-col gap-3 rounded-card-sm border border-warning bg-warning-bg p-4">
          <div className="flex items-start gap-2">
            <TriangleAlert className="mt-0.5 size-4.5 shrink-0 text-warning" aria-hidden="true" />
            <p ref={warningRef} tabIndex={-1} className="text-body text-fg outline-none">
              {replaceWarning}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="danger" isLoading={isReplacing} onClick={onReplace}>
              {TEXTS.replaceConfirm}
            </Button>
            <Button variant="secondary" disabled={isReplacing} onClick={cancelReplace}>
              {TEXTS.replaceCancel}
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <Button ref={replaceRef} variant="outline" leftIcon={<RefreshCw />} onClick={startReplace}>
            {TEXTS.replace}
          </Button>
        </div>
      )}
    </div>
  )
}
