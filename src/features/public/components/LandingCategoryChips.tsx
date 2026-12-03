import Button from '../../../components/ui/Button'
import type { Category } from '../../vendors/types/vendor'

type LandingCategoryChipsProps = {
  categories: Category[]
  value: string
  onChange: (code: string) => void
}

// Toggle buttons like the forum filter; on mobile they scroll sideways with a fade
export default function LandingCategoryChips({
  categories,
  value,
  onChange,
}: LandingCategoryChipsProps) {
  return (
    <div className="relative">
      <div
        role="group"
        aria-label="Vendor categories"
        className="flex gap-2 overflow-x-auto p-1 pr-10 sm:flex-wrap sm:overflow-visible sm:pr-1"
      >
        {categories.map((category) => {
          const pressed = category.code === value
          return (
            <Button
              key={category.code}
              variant={pressed ? 'primary' : 'secondary'}
              aria-pressed={pressed}
              onClick={() => onChange(category.code)}
              className="shrink-0"
            >
              {category.name}
            </Button>
          )
        })}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-surface sm:hidden"
      />
    </div>
  )
}
