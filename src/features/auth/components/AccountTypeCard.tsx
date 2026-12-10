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
    // No border: light uses a shadow, dark a lighter background (surface is too close to the canvas).
    // Lifts on hover and when its button has focus; no movement with reduced motion
    <div className="flex flex-col overflow-hidden rounded-card bg-surface shadow-card transition duration-200 ease-out focus-within:shadow-card-hover hover:shadow-card-hover motion-safe:focus-within:-translate-y-1 motion-safe:hover:-translate-y-1 dark:bg-subtle dark:shadow-none dark:focus-within:shadow-none dark:hover:shadow-none">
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
