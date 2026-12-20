import type { FormEvent } from 'react'
import { Search } from 'lucide-react'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { SEARCH_MAX } from '../hooks/useGuestFilters'
import { cn } from '../../../utils/cn'

type GuestSearchProps = {
  // The search in the URL, null = none
  value: string | null
  onSearch: (next: string | null) => void
  className?: string
}

// One box, so no React Hook Form: searches on Enter or the button, not while typing.
// An empty search clears it
export default function GuestSearch({ value, onSearch, className }: GuestSearchProps) {
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    onSearch(text === '' ? null : text)
  }

  return (
    <form
      role="search"
      noValidate
      onSubmit={onSubmit}
      className={cn('flex items-end gap-2', className)}
    >
      <FormField label={TEXTS.searchLabel} className="min-w-0 flex-1">
        {/* key: shows the URL's search again after Back or "Show all guests" */}
        <Input
          key={value ?? ''}
          type="search"
          name="q"
          defaultValue={value ?? ''}
          maxLength={SEARCH_MAX}
          autoComplete="off"
          placeholder={TEXTS.searchPlaceholder}
        />
      </FormField>
      <Button type="submit" variant="outline" leftIcon={<Search />} className="shrink-0">
        {TEXTS.search}
      </Button>
    </form>
  )
}
