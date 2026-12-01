import { Search } from 'lucide-react'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import { MAX_SEARCH_LENGTH } from '../hooks/useForumFilters'

type ForumSearchProps = {
  value: string
  onChange: (text: string) => void
  // Enter applies the search right away
  onSubmit: () => void
  className?: string
}

export default function ForumSearch({ value, onChange, onSubmit, className }: ForumSearchProps) {
  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <FormField label="Search discussions">
        <Input
          type="search"
          placeholder="e.g. poruwa, photographers"
          maxLength={MAX_SEARCH_LENGTH}
          enterKeyHint="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rightSlot={<Search className="mr-2 text-fg-tertiary" aria-hidden="true" />}
        />
      </FormField>
    </form>
  )
}
