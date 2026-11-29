import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import type { LatLngExpression } from 'leaflet'

type MapFocus = {
  id: string | number
  position: [number, number]
  zoom: number
}

type OpenStreetMapViewProps = {
  children?: ReactNode
  className: string
  center: LatLngExpression
  zoom: number
  focus?: MapFocus
  fitPoints?: [number, number][]
}

function MapViewport({ focus, fitPoints }: Pick<OpenStreetMapViewProps, 'focus' | 'fitPoints'>) {
  const map = useMap()
  const [focusLat, focusLng] = focus?.position ?? [0, 0]

  useEffect(() => {
    if (fitPoints && fitPoints.length > 1) {
      map.fitBounds(fitPoints, { padding: [28, 28], maxZoom: 16 })
    }
  }, [fitPoints, map])

  useEffect(() => {
    if (focus) map.flyTo([focusLat, focusLng], focus.zoom, { duration: 0.5 })
  }, [focus?.id, focus?.zoom, focusLat, focusLng, map])

  return null
}

export default function OpenStreetMapView({
  children,
  className,
  center,
  zoom,
  focus,
  fitPoints,
}: OpenStreetMapViewProps) {
  return (
    <MapContainer
      className={className}
      center={center}
      zoom={zoom}
      zoomControl={false}
      scrollWheelZoom={false}
      attributionControl
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      />
      <MapViewport focus={focus} fitPoints={fitPoints} />
      {children}
    </MapContainer>
  )
}
