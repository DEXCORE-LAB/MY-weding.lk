import type { ReactNode, Ref } from 'react'

type PlanningBannerProps = {
  title: string
  text: string
  // Use variant="secondary" for buttons: easy to read on purple in both themes
  actions?: ReactNode
  // For pages that move the focus to the title
  titleRef?: Ref<HTMLHeadingElement>
}

// Purple header of the task list and budget pages, same look as the overview
export default function PlanningBanner({ title, text, actions, titleRef }: PlanningBannerProps) {
  return (
    <header className="flex flex-col gap-5 rounded-card bg-linear-to-r from-primary to-secondary px-5 py-8 text-on-brand sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 ref={titleRef} tabIndex={-1} className="text-h2 break-words outline-none sm:text-h1">
          {title}
        </h1>
        <p className="text-body">{text}</p>
      </div>
      {/* White ring: the buttons' own purple focus outline can't be seen here */}
      {actions && (
        <div className="flex shrink-0 flex-wrap gap-3 **:focus-visible:ring-2 **:focus-visible:ring-on-brand">
          {actions}
        </div>
      )}
    </header>
  )
}
