import { forumCategoryLabel, type ForumCategory } from '../constants/forumCategories'

type ForumCategoryChipProps = {
  category: ForumCategory
}

export default function ForumCategoryChip({ category }: ForumCategoryChipProps) {
  return (
    <span className="rounded-pill bg-soft px-2.5 py-0.5 text-small font-medium text-fg">
      {forumCategoryLabel(category)}
    </span>
  )
}
