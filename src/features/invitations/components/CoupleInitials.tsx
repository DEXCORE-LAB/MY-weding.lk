type CoupleInitialsProps = {
  brideName: string
  groomName: string
}

// Array.from keeps a full character even outside the basic alphabet
function initial(name: string) {
  return (Array.from(name.trim())[0] ?? '').toUpperCase()
}

// Round "N & K" monogram. Hidden from screen readers: the names are already in the h1
export default function CoupleInitials({ brideName, groomName }: CoupleInitialsProps) {
  return (
    <div
      aria-hidden="true"
      className="flex size-28 shrink-0 items-center justify-center rounded-pill border-2 border-accent bg-subtle font-script text-h1 font-normal text-fg-brand"
    >
      {initial(brideName)} &amp; {initial(groomName)}
    </div>
  )
}
