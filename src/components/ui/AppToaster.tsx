import { Toaster } from 'sonner'
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../utils/cn'

// sonner's CSS isn't layered, so it beats Tailwind where they clash (e.g. outline: none);
// unstyled turns off its colours and we style toasts with our tokens instead
export default function AppToaster() {
  // Same breakpoint as Tailwind's sm
  const isDesktop = useMediaQuery('(min-width: 640px)')

  return (
    <Toaster
      position={isDesktop ? 'bottom-right' : 'top-center'}
      closeButton
      icons={{
        success: <CircleCheck className="text-success" aria-hidden="true" />,
        error: <CircleAlert className="text-error" aria-hidden="true" />,
        info: <Info className="text-update" aria-hidden="true" />,
        warning: <TriangleAlert className="text-warning" aria-hidden="true" />,
        loading: (
          <LoaderCircle className="text-fg-secondary motion-safe:animate-spin" aria-hidden="true" />
        ),
        close: <X className="size-4" aria-hidden="true" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            'flex w-full items-start gap-3 rounded-card-sm border border-line-default bg-surface p-4 text-fg shadow-popup',
            // ! beats sonner's own "outline: none" on toasts
            'focus-visible:outline-2! focus-visible:outline-offset-2 focus-visible:outline-line-secondary!',
          ),
          icon: 'flex h-lh shrink-0 items-center text-body [&_svg]:size-5',
          content: 'flex min-w-0 flex-1 flex-col gap-0.5',
          title: 'text-body font-semibold text-fg',
          description: 'text-small text-fg-secondary',
          // Close sits first in sonner's markup; order-last moves it to the right
          closeButton:
            'order-last flex size-7 shrink-0 items-center justify-center rounded-pill text-fg-secondary hover:bg-subtle focus-visible:outline-2 focus-visible:outline-line-secondary',
        },
      }}
    />
  )
}
