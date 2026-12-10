import ButtonLink from '../../../components/ui/ButtonLink'

type AccountTypeCardProps = {
  title: string
  description: string
  // Imported image URL (src/assets/register)
  image: string
  imageAlt: string
  // Where the button goes, e.g. ROUTES.REGISTER_COUPLE
  to: string
  actionLabel: string
}

// One choice on the role chooser: photo, title, text, link styled as a button
export default function AccountTypeCard({
  title,
  description,
  image,
  imageAlt,
  to,
  actionLabel,
}: AccountTypeCardProps) {
  return (
    // line-secondary: line-default almost vanishes on the dark canvas
    <div className="flex flex-col overflow-hidden rounded-card border border-line-secondary bg-surface">
      <img
        src={image}
        alt={imageAlt}
        width={1200}
        height={800}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-6">
        <h2 className="text-h3 text-fg">{title}</h2>
        <p className="text-body text-fg-secondary">{description}</p>
        {/* mt-auto keeps both buttons on one line when the texts differ in length */}
        <div className="mt-auto pt-4">
          <ButtonLink to={to} variant="gradient" fullWidth>
            {actionLabel}
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
