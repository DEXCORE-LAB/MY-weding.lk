import { lazy, Suspense, type ComponentType } from 'react'
import { ExternalLink } from 'lucide-react'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { districtLabel } from '../../../constants/districts'
import { cn } from '../../../utils/cn'
import type { VendorDetail } from '../types/vendor'
import type { VendorMapProps } from './VendorMap'

// If the map file can't be downloaded (offline, new deploy), show a note instead of crashing
const MapUnavailable: ComponentType<VendorMapProps> = () => (
  <p className="text-body text-fg-secondary">The map couldn't load. Use the link below.</p>
)

const VendorMap = lazy<ComponentType<VendorMapProps>>(() =>
  import('./VendorMap').catch(() => ({ default: MapUnavailable })),
)

const linkClasses = cn(
  'inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-secondary underline-offset-4 hover:text-fg hover:underline',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
)

type VendorLocationProps = {
  vendor: Pick<VendorDetail, 'businessName' | 'address' | 'district' | 'latitude' | 'longitude'>
}

// Map only when the vendor has coordinates; the address is always shown as text
export default function VendorLocation({ vendor }: VendorLocationProps) {
  const { businessName, address, district, latitude, longitude } = vendor

  const hasCoordinates = latitude !== null && longitude !== null
  const osmUrl = hasCoordinates
    ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`
    : undefined

  return (
    <div className="flex flex-col gap-3">
      {hasCoordinates && (
        <Suspense
          fallback={
            <div>
              <Loader label="Loading map" className="sr-only" />
              <Skeleton className="h-56 w-full rounded-card-sm sm:h-64" />
            </div>
          }
        >
          <VendorMap latitude={latitude} longitude={longitude} businessName={businessName} />
        </Suspense>
      )}

      <div>
        {address && <p className="text-body text-fg">{address}</p>}
        <p className="text-body text-fg-secondary">{districtLabel(district)} District</p>
      </div>

      {osmUrl && (
        <a href={osmUrl} target="_blank" rel="noopener noreferrer" className={linkClasses}>
          Open in OpenStreetMap
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}
