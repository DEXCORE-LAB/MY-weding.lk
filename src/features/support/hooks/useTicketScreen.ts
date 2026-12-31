import { useLayoutEffect, useRef } from 'react'

// Same as Tailwind's md: from here the sidebar is a column, so there is no top bar
const NO_TOP_BAR_QUERY = '(min-width: 48rem)'
const TOP_BAR_HEIGHT = 64

// The visible part is this much smaller than the page: a keyboard, not just the address bar
const KEYBOARD_MIN_HEIGHT = 150

// Below this there's no room to keep the ticket's header in view
const SHORT_HEIGHT = 440

// Small screens (SMW-154): makes the open ticket exactly as high as the visible screen under the
// top bar, so only the messages scroll. Follows the keyboard too, which CSS heights don't.
// Put the ref on a direct child of the PageContainer (it takes no ref itself), and that one
// directly in <main>. The container gets the height, and data-short while there's little room
export function useTicketScreen(active: boolean) {
  const contentRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = contentRef.current?.parentElement
    const main = box?.parentElement
    if (!active || !box || !main) return

    const viewport = window.visualViewport
    const noTopBar = window.matchMedia(NO_TOP_BAR_QUERY)

    const update = () => {
      // × scale: zooming in with two fingers must not shrink the page
      const visible = viewport ? viewport.height * viewport.scale : window.innerHeight
      const keyboardOpen = document.documentElement.clientHeight - visible > KEYBOARD_MIN_HEIGHT

      // Everything above: the top bar and, if it shows, the email banner
      const top = main.getBoundingClientRect().top + window.scrollY
      const topBar = noTopBar.matches ? 0 : TOP_BAR_HEIGHT
      // While typing, the ticket covers the banner to win its space back
      const start = keyboardOpen ? Math.min(top, topBar) : top
      const height = visible - start

      box.style.marginTop = `${start - top}px`
      box.style.height = `${height}px`
      box.toggleAttribute('data-short', height < SHORT_HEIGHT)

      // Phones move the page up when the keyboard opens. Everything fits now, so move it back
      if (keyboardOpen && (viewport?.scale ?? 1) === 1) window.scrollTo(0, 0)
    }

    update()
    // The size of <main> changes when the banner is dismissed
    const observer = new ResizeObserver(update)
    observer.observe(main)
    viewport?.addEventListener('resize', update)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      viewport?.removeEventListener('resize', update)
      window.removeEventListener('resize', update)
      box.style.marginTop = ''
      box.style.height = ''
      box.removeAttribute('data-short')
    }
  }, [active])

  return contentRef
}
