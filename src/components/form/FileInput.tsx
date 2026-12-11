import { useId, useImperativeHandle, useRef, type ComponentProps, type Ref } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import Button from '../ui/Button'
import { buttonClasses } from '../ui/buttonStyles'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

type FileInputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'multiple' | 'ref'
> & {
  ref?: Ref<HTMLInputElement>
  value: File | null
  onChange: (file: File | null) => void
  buttonLabel?: string
  // Shown on the button once a file is chosen
  changeLabel?: string
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.ceil(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// One file, controlled (use RHF's Controller). Checks like type and size belong in the schema.
// className goes on the wrapper (layout only)
export default function FileInput({
  ref,
  id,
  value,
  onChange,
  buttonLabel = 'Choose file',
  changeLabel = 'Choose another file',
  disabled,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FileInputProps) {
  const field = useFormField()
  const generatedId = useId()
  const inputId = id ?? field?.id ?? generatedId
  const fileId = `${inputId}-file`
  const inputRef = useRef<HTMLInputElement>(null)

  // RHF focuses this on an error
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

  const invalid = ariaInvalid ?? (field?.invalid || undefined)
  // The chosen file is read out together with the hint and error
  const describedBy =
    [value ? fileId : undefined, field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') ||
    undefined

  function handleRemove() {
    onChange(null)
    // Removing the row would otherwise drop focus to the page
    inputRef.current?.focus()
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-3">
        {/* sr-only, not hidden: it stays in the tab order and screen readers find it */}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="peer sr-only"
          onChange={(event) => {
            onChange(event.target.files?.[0] ?? null)
            // Lets the same file be picked again after Remove
            event.target.value = ''
          }}
          {...props}
        />
        {/* Looks like a button; clicking it opens the picker. The focus ring follows the real input */}
        <label
          htmlFor={inputId}
          className={cn(
            buttonClasses({ variant: 'secondary' }),
            'cursor-pointer',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-secondary',
            'peer-aria-invalid:border-error peer-aria-invalid:peer-focus-visible:outline-error',
            // Same faded look as a disabled Button; no hover and no click
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <Upload aria-hidden="true" />
          {value ? changeLabel : buttonLabel}
        </label>
        {!value && (
          // The input already tells screen readers nothing is chosen
          <span className="text-small text-fg-secondary" aria-hidden="true">
            No file chosen
          </span>
        )}
      </div>

      {value && (
        <div className="flex items-center gap-3 rounded-input border border-line-default bg-subtle py-1 pr-1 pl-3">
          <FileText className="size-4.5 shrink-0 text-fg-brand" aria-hidden="true" />
          <p id={fileId} className="min-w-0 flex-1 text-body text-fg">
            <span className="block truncate">{value.name}</span>
            <span className="text-small text-fg-secondary">{formatSize(value.size)}</span>
          </p>
          <Button
            variant="secondary"
            iconOnly
            aria-label={`Remove ${value.name}`}
            onClick={handleRemove}
            disabled={disabled}
          >
            <X />
          </Button>
        </div>
      )}
    </div>
  )
}
