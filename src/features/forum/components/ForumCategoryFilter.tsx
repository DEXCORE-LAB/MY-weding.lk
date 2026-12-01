import { useId } from 'react'
import Button from '../../../components/ui/Button'
import { FORUM_CATEGORIES, type ForumCategory } from '../constants/forumCategories'
import { cn } from '../../../utils/cn'

type ForumCategoryFilterProps = {
  // undefined = All
  value?: ForumCategory
  onChange: (category?: ForumCategory) => void
  className?: string
}

const OPTIONS: { value?: ForumCategory; label: string }[] = [
  { value: undefined, label: 'All' },
  ...FORUM_CATEGORIES,
]

// Toggle buttons; aria-pressed tells screen readers which one is on
export default function ForumCategoryFilter({ value, onChange, className }: ForumCategoryFilterProps) {
  const labelId = useId()

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <p id={labelId} className="text-body font-semibold text-fg">
        Category
      </p>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {OPTIONS.map((option) => {
          const pressed = option.value === value
          return (
            <Button
              key={option.label}
              variant={pressed ? 'primary' : 'secondary'}
              aria-pressed={pressed}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
