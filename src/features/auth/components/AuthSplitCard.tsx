import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import { cn } from '../../../utils/cn'
import { useOnWhiteAuthPage } from './whiteAuthPageContext'
import AuthCardHeader from './AuthCardHeader'

// Height of the purple scrim over the photo. Change it here only (e.g. h-2/5 shorter,
// h-1/2 taller); the stops below are percentages of it
const SCRIM_HEIGHT = 'h-9/20'

// overlay-purple at a given opacity, from the token (no hex)
const purple = (percent: number) =>
  `color-mix(in oklab, var(--color-overlay-purple) ${percent}%, transparent)`

// Eased fade-off: stays strong low down where the text sits, then tails off slowly so
// there's no visible edge. More stops than Tailwind's from/via/to allow, hence inline
const SCRIM_STYLE = {
  backgroundImage: `linear-gradient(to top, ${[
    `${purple(85)} 0%`,
    `${purple(75)} 25%`,
    `${purple(58)} 45%`,
    `${purple(38)} 62%`,
    `${purple(18)} 77%`,
    `${purple(6)} 90%`,
    `${purple(0)} 100%`,
  ].join(', ')})`,
}

// Soft dark-purple glow, no hard outline: a tight one for the letter edges and a wide one
// that darkens the area behind the lines, for where the scrim is light over a bright photo
const TEXT_SHADOW_STYLE = {
  textShadow: `0 1px 3px ${purple(60)}, 0 0 16px ${purple(50)}`,
}

type AuthSplitCardProps = {
  // Leave out title (and description) when the children draw their own AuthCardHeader,
  // e.g. the verify page's Email / Mobile views (SMW-94)
  title?: string
  description?: ReactNode
  children: ReactNode
  icon?: LucideIcon
  footer?: ReactNode
  // Line above the title, e.g. a step label
  eyebrow?: ReactNode
  // Imported photo URL. Decorative (alt=""): the page says everything without it
  image: string
  // CSS object-position for the crop, e.g. "center 30%" (SMW-94). Default: centre.
  // Inline because Tailwind has no token for it
  imagePosition?: string
  // White text at the bottom of the photo, e.g. "Your account is protected."
  imageTitle?: string
  imageText?: string
  // Full page width with a taller card (login page)
  wide?: boolean
}

// AuthCard with a photo beside the form from lg up (SMW-93). Below lg it looks exactly like
// AuthCard: the form keeps the same width on both sides of the breakpoint
export default function AuthSplitCard({
  title,
  description,
  children,
  icon,
  footer,
  eyebrow,
  image,
  imagePosition,
  imageTitle,
  imageText,
  wide = false,
}: AuthSplitCardProps) {
  const onWhitePage = useOnWhiteAuthPage()

  return (
    <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
      <div
        className={cn(
          'flex w-full max-w-md overflow-hidden rounded-card border border-line-subtle bg-surface',
          wide ? 'lg:max-w-none' : 'lg:max-w-4xl',
          // The border is invisible on a white page: same soft shadow as the chooser cards
          onWhitePage && 'shadow-card dark:shadow-none',
        )}
      >
        <div className={cn('relative hidden shrink-0 lg:block', wide ? 'w-2/5' : 'w-1/2')}>
          {/* Absolute, so the tall photo is cropped to the form's height instead of
              stretching the card */}
          <img
            src={image}
            alt=""
            className="absolute inset-0 size-full object-cover"
            style={imagePosition ? { objectPosition: imagePosition } : undefined}
            // Hidden below lg: lazy keeps phones from downloading it; on desktop it's on
            // screen, so it still loads right away
            loading="lazy"
            decoding="async"
          />
          {/* Gold wash from the top. A separate layer from the purple: mixing the two at
              mid opacity turns brown, so they only meet where both are almost clear */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-overlay-gold/35 to-overlay-gold/0"
          />
          {/* Purple scrim: one eased gradient, no edge. Height lives in SCRIM_HEIGHT */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 ${SCRIM_HEIGHT}`}
            style={SCRIM_STYLE}
          />
          {(imageTitle || imageText) && (
            // On top of the scrim, not in its own box. p, not a heading: the panel comes
            // before the form's h1
            <div
              className="absolute inset-x-0 bottom-0 flex flex-col gap-2 px-10 pb-8"
              style={TEXT_SHADOW_STYLE}
            >
              {imageTitle && (
                <p className={cn('text-on-brand', wide ? 'text-h2' : 'text-h3')}>{imageTitle}</p>
              )}
              {imageText && <p className="text-body text-on-brand">{imageText}</p>}
            </div>
          )}
        </div>
        {/* min-h: a short view (e.g. one button) still shows a decent slice of photo */}
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col justify-center p-6 sm:p-8 lg:p-10',
            wide ? 'lg:min-h-160' : 'lg:min-h-120',
          )}
        >
          {title && (
            <AuthCardHeader
              title={title}
              description={description}
              icon={icon}
              eyebrow={eyebrow}
            />
          )}
          {children}
        </div>
      </div>
      {footer && <p className="mt-6 text-center text-body text-fg">{footer}</p>}
    </PageContainer>
  )
}
