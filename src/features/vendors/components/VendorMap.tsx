import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'

// Loaded with React.lazy, so Leaflet stays out of the main bundle

export type VendorMapProps = {
  latitude: number
  longitude: number
  businessName: string
}

// Leaflet's default icon looks for images by a CSS path that breaks once Vite bundles it,
// so we import the images and build the icon ourselves
const markerIcon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
})

const ZOOM = 15

export default function VendorMap({ latitude, longitude, businessName }: VendorMapProps) {
  // On touch screens one finger should scroll the page, not move the map (+/- still zoom).
  // Leaflet reads this only when the map is created, so no need to watch it
  const isTouchScreen = window.matchMedia('(pointer: coarse)').matches

  // MapContainer doesn't pass aria props to its div, so set them on the Leaflet container
  const labelMap = (map: L.Map | null) => {
    const container = map?.getContainer()
    container?.setAttribute('role', 'region')
    container?.setAttribute('aria-label', `Map showing where ${businessName} is`)
  }

  return (
    // isolate: Leaflet's z-indexes stay inside, so the map never covers the sticky navbar
    <div className="isolate overflow-hidden rounded-card-sm border border-line-subtle">
      <MapContainer
        ref={labelMap}
        center={[latitude, longitude]}
        zoom={ZOOM}
        // Page scrolling shouldn't zoom the map; buttons and pinch still do
        scrollWheelZoom={false}
        dragging={!isTouchScreen}
        className="h-56 w-full sm:h-64"
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {/* Not clickable, so it isn't an extra Tab stop with nothing to do */}
        <Marker position={[latitude, longitude]} icon={markerIcon} interactive={false} />
      </MapContainer>
    </div>
  )
}
