import { useId } from 'react'
import { Upload } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'

// Only shows what's coming (SMW-158): the upload itself isn't built yet
export default function BulkUploadCard() {
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={headingId} className="text-h3 text-fg">
            {TEXTS.uploadHeading}
          </h2>
          <span className="rounded-pill bg-subtle px-3 py-1 text-small font-medium text-fg">
            {TEXTS.comingSoon}
          </span>
        </div>
        <p className="text-body text-fg-secondary">{TEXTS.uploadDescription}</p>
      </div>
      <Button variant="outline" leftIcon={<Upload />} disabled className="shrink-0 self-start sm:self-center">
        {TEXTS.uploadButton}
      </Button>
    </section>
  )
}
